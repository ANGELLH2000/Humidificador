// i2c.h - Moray, entrega 05: el bus I2C hecho a mano.
//
// Son las secciones 1 y 2 del sht31.h de la entrega 04, más i2c_responde.
// No usa la librería Wire: así el BH1750 se lee con las mismas cinco
// funciones de pines que el SHT31 y se puede llevar a otro microcontrolador
// reescribiendo solo la sección 1.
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

// Deja el bus en un estado conocido (recomendación de la hoja del SHT31, sección 4.9): con SDA suelta,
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

// ¿Hay alguien en esta dirección? Manda solo la dirección y mira el ACK.
static bool i2c_responde(uint8_t dir) {
  i2c_start();
  bool ack = i2c_escribir(dir << 1);
  i2c_stop();
  return ack;
}
