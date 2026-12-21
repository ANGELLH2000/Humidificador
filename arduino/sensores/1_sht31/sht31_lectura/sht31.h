// sht31.h - Moray, entrega 04: el SHT31 por I2C, hecho a mano.
//
// No usa la librería Wire: cada bit del bus I2C sale de este archivo, para
// que se vea qué pasa en los cables y para poder llevarlo a otro
// microcontrolador. Tiene tres secciones:
//   1. Pines: lo único que depende del Arduino (cinco funciones cortas).
//   2. I2C bit a bit: START, STOP, escribir un byte y leer un byte.
//   3. SHT31: órdenes de 16 bits, CRC-8 y conversión de la medida.
#pragma once
#include <Arduino.h>

// =============================================================== 1. pines
// Para otro microcontrolador, reescribe solo esta sección.
#ifndef PIN_SDA
#define PIN_SDA A4          // en el Uno y el Nano, A4 es SDA
#endif
#ifndef PIN_SCL
#define PIN_SCL A5          // y A5 es SCL
#endif
#define T_I2C 5             // medio periodo del reloj en µs: 100 kHz como máximo

// Las líneas del I2C son de drenador abierto: nadie las pone en alto.
// "bajar" las une a tierra; "soltar" las deja libres y la resistencia de
// pull-up las sube sola a VDD.
static void bajar(uint8_t pin) {
  digitalWrite(pin, LOW);   // primero el nivel (también apaga el pull-up interno)
  pinMode(pin, OUTPUT);     // y luego la salida: el pin queda a 0 V
}
static void soltar(uint8_t pin) { pinMode(pin, INPUT); }   // alta impedancia
static bool leer_pin(uint8_t pin) { return digitalRead(pin) == HIGH; }
static void espera_us(unsigned int us) { delayMicroseconds(us); }
static void espera_ms(unsigned long ms) { delay(ms); }

// ======================================================= 2. I2C bit a bit
// Sube SCL y espera a que de verdad suba: un esclavo puede retenerla en
// bajo mientras termina algo (clock stretching).
static void scl_arriba() {
  soltar(PIN_SCL);
  unsigned int n = 0;
  while (!leer_pin(PIN_SCL) && n < 2000) { espera_us(1); n++; }
  espera_us(T_I2C);
}

// START: SDA baja mientras SCL está en alto. Sirve también como START repetido.
static void i2c_start() {
  soltar(PIN_SDA);
  scl_arriba();
  bajar(PIN_SDA);
  espera_us(T_I2C);
  bajar(PIN_SCL);
  espera_us(T_I2C);
}

// STOP: SDA sube mientras SCL está en alto.
static void i2c_stop() {
  bajar(PIN_SDA);
  espera_us(T_I2C);
  scl_arriba();
  soltar(PIN_SDA);
  espera_us(T_I2C);
}

// Manda 8 bits, el más significativo primero, y lee el noveno bit.
// Devuelve true si el esclavo respondió ACK (bajó SDA).
static bool i2c_escribir(uint8_t b) {
  for (uint8_t i = 0; i < 8; i++) {
    if (b & 0x80) soltar(PIN_SDA); else bajar(PIN_SDA);
    b <<= 1;
    espera_us(T_I2C);       // el dato se prepara con SCL en bajo
    scl_arriba();           // el esclavo lo lee con SCL en alto
    bajar(PIN_SCL);
  }
  soltar(PIN_SDA);          // noveno pulso: ahora habla el esclavo
  espera_us(T_I2C);
  scl_arriba();
  bool ack = !leer_pin(PIN_SDA);
  bajar(PIN_SCL);
  espera_us(T_I2C);
  return ack;
}

// Lee 8 bits. Con ack = true el maestro pide otro byte; con false avisa
// que es el último (NACK).
static uint8_t i2c_leer(bool ack) {
  uint8_t b = 0;
  soltar(PIN_SDA);
  for (uint8_t i = 0; i < 8; i++) {
    espera_us(T_I2C);
    scl_arriba();
    b = (b << 1) | (leer_pin(PIN_SDA) ? 1 : 0);
    bajar(PIN_SCL);
  }
  if (ack) bajar(PIN_SDA); else soltar(PIN_SDA);
  espera_us(T_I2C);
  scl_arriba();
  bajar(PIN_SCL);
  soltar(PIN_SDA);
  espera_us(T_I2C);
  return b;
}

// Deja el bus en un estado conocido (hoja de datos, 4.9): con SDA suelta,
// nueve pulsos de reloj y luego un START y un STOP.
static void i2c_iniciar() {
  soltar(PIN_SDA);
  soltar(PIN_SCL);
  espera_us(T_I2C);
  for (uint8_t i = 0; i < 9; i++) {
    bajar(PIN_SCL);
    espera_us(T_I2C);
    scl_arriba();
  }
  i2c_start();
  i2c_stop();
}

// ============================================================== 3. SHT31
#define SHT_DIR        0x44     // ADDR a GND (0x45 si ADDR va a VDD)
#define SHT_MEDIR      0x2400   // una medición, repetibilidad alta, sin clock stretching
#define SHT_ESTADO     0xF32D   // leer el registro de estado
#define SHT_BORRAR     0x3041   // borrar las banderas del estado
#define SHT_REINICIO   0x30A2   // reinicio por orden (soft reset)
#define SHT_CALOR_ON   0x306D   // prender el calentador interno
#define SHT_CALOR_OFF  0x3066   // apagarlo

// Códigos de resultado
#define SHT_BIEN        0
#define SHT_SIN_ACK     1   // nadie contestó a la dirección o a la orden
#define SHT_NO_LISTO    2   // contestó NACK al pedir datos: aún mide
#define SHT_ERROR_CRC   3   // llegó un dato con el CRC equivocado

// CRC-8 del SHT31: polinomio 0x31 (x^8 + x^5 + x^4 + 1), valor inicial 0xFF,
// sin reflejar ni XOR final. crc8 de {0xBE, 0xEF} da 0x92.
static uint8_t crc8(const uint8_t *d, uint8_t n) {
  uint8_t crc = 0xFF;
  for (uint8_t i = 0; i < n; i++) {
    crc ^= d[i];
    for (uint8_t k = 0; k < 8; k++)
      crc = (crc & 0x80) ? (uint8_t)((crc << 1) ^ 0x31) : (uint8_t)(crc << 1);
  }
  return crc;
}

// Manda una orden de 16 bits: dirección + escribir, byte alto, byte bajo.
static bool sht_orden(uint16_t orden) {
  i2c_start();
  bool ok = i2c_escribir(SHT_DIR << 1);          // 0x88
  ok = ok && i2c_escribir(orden >> 8);
  ok = ok && i2c_escribir(orden & 0xFF);
  i2c_stop();
  return ok;
}

// Lee n palabras de 16 bits; cada una llega como alto, bajo y CRC.
// crudos recibe los 3n bytes tal como llegaron (puede ser NULL).
static uint8_t sht_leer(uint16_t *pal, uint8_t n, uint8_t *crudos) {
  uint8_t b[6];
  i2c_start();
  if (!i2c_escribir((SHT_DIR << 1) | 1)) {      // 0x89: dirección + leer
    i2c_stop();
    return SHT_NO_LISTO;
  }
  for (uint8_t k = 0; k < 3 * n; k++)
    b[k] = i2c_leer(k < 3 * n - 1);              // NACK en el último byte
  i2c_stop();
  if (crudos)
    for (uint8_t k = 0; k < 3 * n; k++) crudos[k] = b[k];
  for (uint8_t i = 0; i < n; i++) {
    if (crc8(&b[3 * i], 2) != b[3 * i + 2]) return SHT_ERROR_CRC;
    pal[i] = ((uint16_t)b[3 * i] << 8) | b[3 * i + 1];
  }
  return SHT_BIEN;
}

// Una medición completa. Entrega la temperatura en centésimas de °C y la
// humedad relativa en centésimas de %, con aritmética entera:
//   T  = -45 + 175 * S_T / 65535        HR = 100 * S_HR / 65535
static uint8_t sht_medir(int16_t *t_cent, uint16_t *hr_cent, uint8_t *crudos) {
  if (!sht_orden(SHT_MEDIR)) return SHT_SIN_ACK;
  espera_ms(16);                                 // 15 ms como máximo (tabla 4)
  uint16_t p[2];
  uint8_t r = sht_leer(p, 2, crudos);
  if (r != SHT_BIEN) return r;
  *t_cent = (int16_t)(-4500L + (long)((17500UL * p[0] + 32767UL) / 65535UL));
  *hr_cent = (uint16_t)((10000UL * p[1] + 32767UL) / 65535UL);
  return SHT_BIEN;
}

// Lee el registro de estado (tabla 17 de la hoja de datos).
static uint8_t sht_estado(uint16_t *estado) {
  if (!sht_orden(SHT_ESTADO)) return SHT_SIN_ACK;
  return sht_leer(estado, 1, NULL);
}

// ¿Hay alguien en esta dirección? Manda solo la dirección y mira el ACK.
static bool i2c_responde(uint8_t dir) {
  i2c_start();
  bool ack = i2c_escribir(dir << 1);
  i2c_stop();
  return ack;
}
