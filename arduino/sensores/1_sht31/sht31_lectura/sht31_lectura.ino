// sht31_lectura.ino - Moray, entrega 04, capítulo 5.
// Lee el SHT31 cada 2 s por I2C hecho a mano (sht31.h) y muestra en el
// monitor serie los 6 bytes que llegan, el CRC, la temperatura, la humedad
// relativa y el punto de rocío.
// Conexión (Uno o Nano): SDA -> A4, SCL -> A5, VIN/VCC -> 5 V o 3.3 V según
// tu módulo (sección 2.5), GND -> GND. Monitor serie a 115200 baudios.
// Teclas: c = prende o apaga el calentador interno, e = muestra el estado.
#include "sht31.h"
#include <math.h>

const unsigned long CADA_MS = 2000;
unsigned long ultima = 0;
bool calentador = false;
unsigned long n_bien = 0, n_error = 0;

void hex2(uint8_t b) {                 // imprime un byte como dos cifras hex
  if (b < 0x10) Serial.print('0');
  Serial.print(b, HEX);
}

void centesimas(long v) {              // imprime 2250 como 22.50
  if (v < 0) { Serial.print('-'); v = -v; }
  Serial.print(v / 100);
  Serial.print('.');
  if (v % 100 < 10) Serial.print('0');
  Serial.print(v % 100);
}

// Punto de rocío con la fórmula de Magnus (sección 1.3).
float rocio(float t, float hr) {
  const float a = 17.625, b = 243.04;
  float g = log(hr / 100.0) + a * t / (b + t);
  return b * g / (a - g);
}

void mostrar_estado() {
  uint16_t e;
  uint8_t r = sht_estado(&e);
  if (r != SHT_BIEN) { Serial.println(F("No pude leer el estado.")); return; }
  Serial.print(F("Estado: 0x"));
  hex2(e >> 8); hex2(e & 0xFF);
  Serial.print(F("  alerta="));      Serial.print((e >> 15) & 1);
  Serial.print(F("  calentador="));  Serial.print((e >> 13) & 1);
  Serial.print(F("  reinicio="));    Serial.print((e >> 4) & 1);
  Serial.print(F("  orden="));       Serial.print((e >> 1) & 1);
  Serial.print(F("  crc_orden="));   Serial.println(e & 1);
}

void setup() {
  Serial.begin(115200);
  i2c_iniciar();
  espera_ms(2);                        // el SHT31 tarda hasta 1 ms en arrancar
  Serial.println(F("Moray - SHT31 por I2C hecho a mano"));
  if (i2c_responde(SHT_DIR)) {
    Serial.println(F("Direccion 0x44: responde (ACK)"));
  } else if (i2c_responde(0x45)) {
    Serial.println(F("Responde en 0x45: tu ADDR va a VDD. Cambia SHT_DIR en sht31.h."));
  } else {
    Serial.println(F("Nadie responde en 0x44 ni en 0x45: revisa cables y pull-ups."));
  }
  sht_orden(SHT_REINICIO);             // reinicio por orden
  espera_ms(2);                        // tarda hasta 1 ms (tabla 4)
  mostrar_estado();                    // tras el reinicio, el bit 4 vale 1
  sht_orden(SHT_BORRAR);
}

void loop() {
  if (Serial.available()) {
    char c = Serial.read();
    if (c == 'c') {
      calentador = !calentador;
      sht_orden(calentador ? SHT_CALOR_ON : SHT_CALOR_OFF);
      Serial.println(calentador ? F("Calentador prendido") : F("Calentador apagado"));
    } else if (c == 'e') {
      mostrar_estado();
    }
  }
  if (millis() - ultima < CADA_MS) return;
  ultima = millis();

  int16_t t;
  uint16_t hr;
  uint8_t b[6];
  uint8_t r = sht_medir(&t, &hr, b);
  if (r != SHT_BIEN) {
    n_error++;
    Serial.print(F("Error "));
    Serial.print(r);
    Serial.println(r == SHT_SIN_ACK ? F(": sin ACK") :
                   r == SHT_NO_LISTO ? F(": aun no termina") : F(": CRC equivocado"));
    return;
  }
  n_bien++;
  Serial.print(F("Bytes "));
  for (uint8_t k = 0; k < 6; k++) { hex2(b[k]); Serial.print(k == 2 ? F(" | ") : F(" ")); }
  Serial.print(F(" T="));
  centesimas(t);
  Serial.print(F(" C  HR="));
  centesimas(hr);
  Serial.print(F(" %  rocio="));
  Serial.print(rocio(t / 100.0, hr / 100.0), 1);
  Serial.println(F(" C"));
}
