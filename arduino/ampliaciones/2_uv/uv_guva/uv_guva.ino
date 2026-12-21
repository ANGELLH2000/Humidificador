// uv_guva.ino - Moray, entrega 05, capítulo 2.
// Lee el módulo con el GUVA-S12SD por la entrada A2 y muestra el voltaje, el
// índice UV y su categoría, cada segundo.
// Conexión (Uno o Nano): OUT -> A2, VCC -> 5 V, GND -> GND.
// Monitor serie a 115200 baudios. Tecla:
//   z = guarda el cero: tapa el sensor por completo y presiona z.
// Luego copia el número que muestra en la constante CERO de abajo.

const uint8_t PIN_UV = A2;
const float VREF = 5.0;          // referencia del ADC: el Uno usa su propio 5 V
const int ESCALA = 1024;         // ADC de 10 bits

int CERO = 0;                    // N con el sensor tapado  (calibra: tecla z)

const unsigned long CADA_MS = 1000;
unsigned long ultima = 0;

// Promedio de 32 lecturas: la señal es pequeña y así baja el ruido.
int leer_promedio() {
  long suma = 0;
  for (uint8_t i = 0; i < 32; i++) suma += analogRead(PIN_UV);
  return (int)((suma + 16) / 32);
}

// Categorías del índice UV de la Organización Mundial de la Salud.
const __FlashStringHelper *categoria(float uvi) {
  if (uvi < 2.5) return F("bajo");
  if (uvi < 5.5) return F("moderado");
  if (uvi < 7.5) return F("alto");
  if (uvi < 10.5) return F("muy alto");
  return F("extremo");
}

void setup() {
  Serial.begin(115200);
  Serial.println(F("Moray - indice UV con el GUVA-S12SD"));
  Serial.println(F("Tecla: z = guardar el cero con el sensor tapado"));
}

void loop() {
  if (Serial.available()) {
    char c = Serial.read();
    if (c == 'z') {
      CERO = leer_promedio();
      Serial.print(F("Cero guardado. Copia en el programa: int CERO = "));
      Serial.print(CERO);
      Serial.println(';');
    }
  }
  if (millis() - ultima < CADA_MS) return;
  ultima = millis();

  int n = leer_promedio() - CERO;
  if (n < 0) n = 0;
  float v = n * VREF / ESCALA;      // ecuación (2.2)
  float uvi = v / 0.1;              // ecuación (2.3)
  Serial.print(F("N = "));
  Serial.print(n);
  Serial.print(F("   V = "));
  Serial.print(v, 3);
  Serial.print(F(" V   indice UV = "));
  Serial.print(uvi, 1);
  Serial.print(F("  ("));
  Serial.print(categoria(uvi));
  Serial.println(')');
}
