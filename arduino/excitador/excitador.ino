// Excitador de pastilla de malla, 108-110 kHz
// Arduino Uno o Nano (ATmega328P, 16 MHz). Salida: pin D9 (OC1A).
// La etapa de compuerta invierte: D9 en BAJO = MOSFET encendido.

const uint16_t TOP_INICIAL  = 147;  // f = 16 MHz / (TOP + 1) = 108.1 kHz
const uint8_t  DUTY_INICIAL = 30;   // % del periodo con el MOSFET encendido
const uint8_t  DUTY_MAX     = 50;   // limite de seguridad

uint16_t top = TOP_INICIAL;
uint8_t duty = DUTY_INICIAL;
bool activo = false;

void apagar() {
  TCCR1A = 0;            // desconecta el temporizador del pin
  TCCR1B = 0;            // detiene el contador
  digitalWrite(9, HIGH); // D9 en alto = MOSFET apagado
  activo = false;
}

void encender() {
  apagar();                         // reinicio limpio: nunca queda un pulso largo
  uint16_t cuentasOn = (uint32_t)duty * (top + 1) / 100;
  if (cuentasOn < 1) cuentasOn = 1;
  TCNT1 = 0;
  ICR1  = top;                      // fija la frecuencia
  OCR1A = cuentasOn - 1;            // D = (OCR1A + 1) / (TOP + 1)
  // Modo 14: PWM rapido con TOP = ICR1.
  // COM1A1:COM1A0 = 1:1 -> salida invertida (en bajo de 0 a OCR1A).
  TCCR1A = _BV(COM1A1) | _BV(COM1A0) | _BV(WGM11);
  TCCR1B = _BV(WGM13) | _BV(WGM12) | _BV(CS10);  // prescaler N = 1
  activo = true;
}

void informar() {
  float fkHz = 16000.0 / (top + 1);
  Serial.print(activo ? "ON   " : "OFF  ");
  Serial.print("f = ");    Serial.print(fkHz, 2);
  Serial.print(" kHz  TOP = "); Serial.print(top);
  Serial.print("  duty = ");    Serial.print(duty);
  Serial.println(" %");
}

void setup() {
  digitalWrite(9, HIGH);  // primero en alto, luego salida: sin pulso al arrancar
  pinMode(9, OUTPUT);
  Serial.begin(115200);
  Serial.println("e=encender a=apagar +/-=frecuencia D/d=duty");
  informar();
}

void loop() {
  if (!Serial.available()) return;
  char c = Serial.read();
  switch (c) {
    case 'e': encender(); break;
    case 'a': apagar();   break;
    case '+': if (top > 140) top--; break;            // TOP menor = f mayor
    case '-': if (top < 159) top++; break;            // 159 = 100.0 kHz
    case 'D': if (duty < DUTY_MAX) duty += 5; break;
    case 'd': if (duty > 10) duty -= 5; break;
    // Prueba en continua del driver. SOLO con VL desconectado:
    // 'l' deja D9 en bajo fijo (compuerta deberia ir a ~11 V),
    // 'h' deja D9 en alto fijo (compuerta deberia ir a ~0 V).
    case 'l': apagar(); digitalWrite(9, LOW);
              Serial.println("PRUEBA: D9 en BAJO fijo (VL desconectado!)"); return;
    case 'h': apagar();
              Serial.println("PRUEBA: D9 en ALTO fijo"); return;
    default: return;
  }
  if (activo && c != 'e') encender();                 // aplica el cambio
  informar();
}
