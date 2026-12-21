// ph_suelo.ino - Moray, entrega 05, capítulo 3.
// Lee la salida Po del módulo PH-4502C por la entrada A3 y calcula el pH con
// una calibración de dos puntos (ecuación 3.2). Avisa cuando la lectura se
// estabiliza.
// Conexión (Uno o Nano): Po -> A3, V+ -> 5 V, las dos G -> GND. Do y To sueltos.
// Con un microcontrolador de 3.3 V y el divisor 2:1, pon DIVISOR = 2.
// Monitor serie a 115200 baudios. Teclas:
//   a = el electrodo está en el tampón A (pH 6.86): guarda su voltaje
//   b = el electrodo está en el tampón B (pH 4.00): guarda su voltaje
// Luego copia los dos voltajes que muestra en las constantes de abajo.

const uint8_t PIN_PH = A3;
const float VREF = 5.0;          // referencia del ADC: el Uno usa su propio 5 V
const int ESCALA = 1024;         // ADC de 10 bits
const float DIVISOR = 1.0;       // 2.0 si Po pasa por el divisor de la sección 3.3

const float PH_A = 6.86;         // pH de los tampones que uses
const float PH_B = 4.00;
float V_A = 2.53;                // voltaje en el tampón A  (calibra: tecla a)
float V_B = 3.04;                // voltaje en el tampón B  (calibra: tecla b)

const unsigned long CADA_MS = 2000;
unsigned long ultima = 0;
float ph_anterior = -1;
uint8_t quietas = 0;             // lecturas seguidas que casi no cambian

// Voltaje en Po: promedio de 64 lecturas.
float leer_voltaje() {
  long suma = 0;
  for (uint8_t i = 0; i < 64; i++) suma += analogRead(PIN_PH);
  return (suma / 64.0) * VREF / ESCALA * DIVISOR;
}

// Ecuación (3.2): la recta que pasa por los dos tampones.
float a_ph(float v) { return PH_A + (v - V_A) * (PH_B - PH_A) / (V_B - V_A); }

void mostrar_calibracion() {
  Serial.print(F("Copia en el programa: float V_A = "));
  Serial.print(V_A, 3);
  Serial.print(F("; float V_B = "));
  Serial.print(V_B, 3);
  Serial.println(';');
  Serial.print(F("Pendiente: "));
  Serial.print((V_B - V_A) / (PH_A - PH_B), 3);
  Serial.println(F(" V por unidad de pH (lo normal es cerca de 0.18)"));
}

void setup() {
  Serial.begin(115200);
  Serial.println(F("Moray - pH con el modulo PH-4502C"));
  Serial.println(F("Teclas: a = guardar tampon A (6.86), b = guardar tampon B (4.00)"));
}

void loop() {
  if (Serial.available()) {
    char c = Serial.read();
    if (c == 'a' || c == 'b') {
      float v = leer_voltaje();
      if (c == 'a') V_A = v; else V_B = v;
      Serial.print(F("Guardado tampon "));
      Serial.print(c == 'a' ? 'A' : 'B');
      Serial.print(F(": "));
      Serial.print(v, 3);
      Serial.println(F(" V"));
      mostrar_calibracion();
    }
  }
  if (millis() - ultima < CADA_MS) return;
  ultima = millis();

  float v = leer_voltaje();
  float ph = a_ph(v);
  if (ph_anterior >= 0 && fabs(ph - ph_anterior) < 0.02) {
    if (quietas < 255) quietas++;
  } else {
    quietas = 0;
  }
  ph_anterior = ph;

  Serial.print(F("Po = "));
  Serial.print(v, 3);
  Serial.print(F(" V   pH = "));
  Serial.print(ph, 2);
  Serial.println(quietas >= 5 ? F("   estable") : F("   esperando..."));
}
