// tres_sensores.ino - Moray, entrega 04, capítulo 10.
// Los tres sensores en un mismo Arduino, una línea cada 2 s:
//   SHT31 (aire) por I2C hecho a mano en A4/A5, sensor capacitivo de suelo
//   en A0 y nivel de agua con dos electrodos en D6, D7 y A1.
// Monitor serie a 115200 baudios.
#include "sht31.h"
#include <math.h>

// ---- suelo (capítulo 6): pon aquí tu calibración
const uint8_t PIN_SUELO = A0;
const int SECO = 600, MOJADO = 300;

// ---- nivel de agua (capítulo 8, alternativa A)
const uint8_t PIN_R = 6, PIN_B = 7, PIN_N = A1;
const float R_REF = 10000.0;
const float UMBRAL_K = 100.0;
bool hay_agua = false;

const unsigned long CADA_MS = 2000;
unsigned long ultima = 0;

int suelo_indice() {
  long suma = 0;
  analogRead(PIN_SUELO);                       // descarta la primera tras cambiar de canal
  for (uint8_t i = 0; i < 16; i++) suma += analogRead(PIN_SUELO);
  int n = (int)((suma + 8) / 16);
  long p = (long)(SECO - n) * 100L / (SECO - MOJADO);
  return (int)(p < 0 ? 0 : (p > 100 ? 100 : p));
}

float nivel_resistencia() {
  digitalWrite(PIN_R, HIGH); digitalWrite(PIN_B, LOW);
  delayMicroseconds(50);
  int n1 = analogRead(PIN_N);
  digitalWrite(PIN_R, LOW); digitalWrite(PIN_B, HIGH);
  delayMicroseconds(50);
  int n2 = analogRead(PIN_N);
  digitalWrite(PIN_B, LOW);
  float x = (n1 + (1024 - n2)) / 2.0;
  if (x >= 1023) return -1;
  return R_REF * x / (1024 - x);
}

float rocio(float t, float hr) {
  float g = log(hr / 100.0) + 17.625 * t / (243.04 + t);
  return 243.04 * g / (17.625 - g);
}

void setup() {
  Serial.begin(115200);
  pinMode(PIN_R, OUTPUT); pinMode(PIN_B, OUTPUT);
  digitalWrite(PIN_R, LOW); digitalWrite(PIN_B, LOW);
  i2c_iniciar();
  espera_ms(2);
  Serial.println(F("Moray - aire, suelo y agua"));
}

void loop() {
  if (millis() - ultima < CADA_MS) return;
  ultima = millis();

  int16_t t; uint16_t hr;
  uint8_t r = sht_medir(&t, &hr, NULL);
  if (r == SHT_BIEN) {
    Serial.print(F("aire "));   Serial.print(t / 100.0, 1);
    Serial.print(F(" C "));     Serial.print(hr / 100.0, 1);
    Serial.print(F(" % rocio ")); Serial.print(rocio(t / 100.0, hr / 100.0), 1);
    Serial.print(F(" C"));
  } else {
    Serial.print(F("aire: error ")); Serial.print(r);
  }

  Serial.print(F(" | suelo ")); Serial.print(suelo_indice()); Serial.print(F(" %"));

  float ra = nivel_resistencia();
  if (ra >= 0 && ra < UMBRAL_K * 1000.0) hay_agua = true;
  else if (ra < 0 || ra > 1.5 * UMBRAL_K * 1000.0) hay_agua = false;
  Serial.print(F(" | agua "));
  Serial.print(hay_agua ? F("hay") : F("FALTA"));
  if (ra >= 0) { Serial.print(F(" (")); Serial.print(ra / 1000.0, 1); Serial.print(F(" kohm)")); }
  Serial.println();
}
