// suelo.ino - Moray, entrega 04, capítulo 6.
// Lee el sensor capacitivo de humedad de suelo v1.2 por su salida analógica
// y la convierte en un índice de 0 % (seco) a 100 % (empapado) con una
// calibración de dos puntos.
// Conexión (Uno o Nano): AOUT -> A0, VCC -> 5 V, GND -> GND.
// Monitor serie a 115200 baudios. Teclas:
//   s = guarda la lectura actual como SECO (sonda al aire o en tierra seca)
//   m = guarda la lectura actual como MOJADO (en agua o en tierra empapada)
// Luego copia los dos números que muestra en las constantes de abajo.

const uint8_t PIN_SUELO = A0;
const float VREF = 5.0;          // referencia del ADC: el Uno usa su propio 5 V
const int ESCALA = 1024;         // ADC de 10 bits: N = V * 1024 / VREF

int SECO = 600;                  // N con la sonda seca      (calibra: tecla s)
int MOJADO = 300;                // N con la sonda empapada  (calibra: tecla m)

const unsigned long CADA_MS = 1000;
unsigned long ultima = 0;

// Promedio de 16 lecturas: baja el ruido 4 veces (raíz de 16).
int leer_promedio() {
  long suma = 0;
  for (uint8_t i = 0; i < 16; i++) suma += analogRead(PIN_SUELO);
  return (int)((suma + 8) / 16);
}

// 0 % en SECO, 100 % en MOJADO, recortado a ese rango.
int indice(int n) {
  long p = (long)(SECO - n) * 100L / (SECO - MOJADO);
  if (p < 0) p = 0;
  if (p > 100) p = 100;
  return (int)p;
}

void setup() {
  Serial.begin(115200);
  Serial.println(F("Moray - sensor capacitivo de suelo v1.2"));
  Serial.println(F("Teclas: s = guardar SECO, m = guardar MOJADO"));
}

void loop() {
  if (Serial.available()) {
    char c = Serial.read();
    if (c == 's' || c == 'm') {
      int n = leer_promedio();
      if (c == 's') SECO = n; else MOJADO = n;
      Serial.print(F("Guardado ")); Serial.print(c == 's' ? F("SECO = ") : F("MOJADO = "));
      Serial.println(n);
      Serial.print(F("Copia en el programa: int SECO = ")); Serial.print(SECO);
      Serial.print(F("; int MOJADO = ")); Serial.print(MOJADO); Serial.println(';');
    }
  }
  if (millis() - ultima < CADA_MS) return;
  ultima = millis();

  int n = leer_promedio();
  float v = n * VREF / ESCALA;
  Serial.print(F("N = "));
  Serial.print(n);
  Serial.print(F("   V = "));
  Serial.print(v, 2);
  Serial.print(F(" V   humedad del suelo = "));
  Serial.print(indice(n));
  Serial.println(F(" %"));
}
