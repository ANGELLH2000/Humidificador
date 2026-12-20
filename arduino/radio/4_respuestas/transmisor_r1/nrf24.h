// nrf24.h: driver mínimo del nRF24L01+ escrito registro por registro.
// Entrega 03 de la serie Moray. Sin librerías de radio: solo SPI.
// Para llevarlo a otro microcontrolador cambia las cinco funciones de la
// sección "1. Lo único que depende del microcontrolador".
#pragma once
#include <SPI.h>

// ---------- Pines (Arduino Uno / Nano)
// SCK = D13, MISO = D12, MOSI = D11 los fija el hardware SPI del ATmega328P.
const uint8_t PIN_CE  = 8;    // CE: habilita la radio (TX o RX)
const uint8_t PIN_CSN = 10;   // CSN: selecciona el chip, activo en bajo
const uint8_t PIN_IRQ = 2;    // IRQ: aviso del chip, activo en bajo

// ---------- Comandos SPI
const uint8_t R_REGISTER   = 0x00;  // 000A AAAA
const uint8_t W_REGISTER   = 0x20;  // 001A AAAA
const uint8_t R_RX_PAYLOAD = 0x61;  // 0110 0001
const uint8_t W_TX_PAYLOAD = 0xA0;  // 1010 0000
const uint8_t FLUSH_TX     = 0xE1;  // 1110 0001
const uint8_t FLUSH_RX     = 0xE2;  // 1110 0010
const uint8_t NOP          = 0xFF;  // 1111 1111
const uint8_t R_RX_PL_WID   = 0x60;  // 0110 0000: largo del paquete (largo dinámico)
const uint8_t W_ACK_PAYLOAD = 0xA8;  // 1010 1PPP: respuesta para el ACK del tubo PPP

// ---------- Direcciones de registros
const uint8_t CONFIG      = 0x00;
const uint8_t EN_AA       = 0x01;
const uint8_t EN_RXADDR   = 0x02;
const uint8_t SETUP_AW    = 0x03;
const uint8_t SETUP_RETR  = 0x04;
const uint8_t RF_CH       = 0x05;
const uint8_t RF_SETUP    = 0x06;
const uint8_t STATUS      = 0x07;
const uint8_t OBSERVE_TX  = 0x08;
const uint8_t RPD         = 0x09;
const uint8_t RX_ADDR_P0  = 0x0A;
const uint8_t RX_ADDR_P1  = 0x0B;
const uint8_t RX_ADDR_P2  = 0x0C;  // tubos 2 a 5: solo el último carácter
const uint8_t RX_ADDR_P3  = 0x0D;
const uint8_t RX_ADDR_P4  = 0x0E;
const uint8_t RX_ADDR_P5  = 0x0F;
const uint8_t TX_ADDR     = 0x10;
const uint8_t RX_PW_P0    = 0x11;
const uint8_t RX_PW_P1    = 0x12;
const uint8_t RX_PW_P2    = 0x13;
const uint8_t RX_PW_P3    = 0x14;
const uint8_t RX_PW_P4    = 0x15;
const uint8_t RX_PW_P5    = 0x16;
const uint8_t FIFO_STATUS = 0x17;
const uint8_t DYNPD       = 0x1C;
const uint8_t FEATURE     = 0x1D;

// ---------- Bits de STATUS
const uint8_t RX_DR  = 0x40;  // llegó un paquete
const uint8_t TX_DS  = 0x20;  // paquete enviado (y confirmado con ACK)
const uint8_t MAX_RT = 0x10;  // se agotaron los reintentos

// ---------- Lo que deben acordar los dos lados
const uint8_t CANAL      = 76;   // 2400 + 76 = 2476 MHz
const uint8_t ANCHO      = 16;   // bytes de carga útil por paquete
// Dirección del enlace, "HUM01": tiene que ser la misma en los dos Arduinos.
const uint8_t DIRECCION[5] = {'H', 'U', 'M', '0', '1'};  // el '1' es el byte bajo

// =====================================================================
// 1. Lo único que depende del microcontrolador
// =====================================================================
inline void csn(bool nivel) { digitalWrite(PIN_CSN, nivel); }
inline void ce(bool nivel)  { digitalWrite(PIN_CE, nivel); }
// spi(): envía b por MOSI y devuelve el byte que llegó por MISO al mismo tiempo
inline uint8_t spi(uint8_t b) { return SPI.transfer(b); }
inline void espera_us(unsigned int us) { delayMicroseconds(us); }
inline void espera_ms(unsigned long ms) { delay(ms); }

// SPI modo 0, MSBit primero, 4 MHz (el chip admite hasta 10 MHz)
const SPISettings AJUSTE_SPI(4000000, MSBFIRST, SPI_MODE0);

// =====================================================================
// 2. Las cuatro transacciones SPI que usa todo lo demás
// =====================================================================
// Cada transacción: CSN baja, comando, datos, CSN sube.
// Mientras sale el comando por MOSI, el chip devuelve STATUS por MISO.
uint8_t nrf_comando(uint8_t cmd) {
  SPI.beginTransaction(AJUSTE_SPI);
  csn(LOW);
  uint8_t status = spi(cmd);
  csn(HIGH);
  SPI.endTransaction();
  return status;
}

uint8_t nrf_leer(uint8_t reg) {
  SPI.beginTransaction(AJUSTE_SPI);
  csn(LOW);
  spi(R_REGISTER | reg);
  uint8_t valor = spi(NOP);       // el byte NOP solo empuja el reloj
  csn(HIGH);
  SPI.endTransaction();
  return valor;
}

uint8_t nrf_escribir(uint8_t reg, uint8_t valor) {
  SPI.beginTransaction(AJUSTE_SPI);
  csn(LOW);
  uint8_t status = spi(W_REGISTER | reg);
  spi(valor);
  csn(HIGH);
  SPI.endTransaction();
  return status;
}

// Varios bytes: comando y después n bytes (para direcciones y cargas útiles).
// Si leer es true, guarda en datos lo que llega por MISO.
uint8_t nrf_bloque(uint8_t cmd, uint8_t *datos, uint8_t n, bool leer) {
  SPI.beginTransaction(AJUSTE_SPI);
  csn(LOW);
  uint8_t status = spi(cmd);
  for (uint8_t i = 0; i < n; i++) {
    uint8_t llega = spi(leer ? NOP : datos[i]);
    if (leer) datos[i] = llega;
  }
  csn(HIGH);
  SPI.endTransaction();
  return status;
}

// Escribe una dirección de 5 bytes en TX_ADDR, RX_ADDR_P0 o RX_ADDR_P1.
// El chip recibe primero el byte menos significativo (LSByte). Aquí ese byte es
// el ÚLTIMO carácter: "HUM01" se envía como '1', '0', 'M', 'U', 'H'. Así los
// tubos 2 a 5, que solo guardan ese byte, se distinguen por el último carácter
// (HUM02, HUM03...).
void nrf_direccion(uint8_t reg, const uint8_t *dir) {
  uint8_t al_reves[5];
  for (uint8_t i = 0; i < 5; i++) al_reves[i] = dir[4 - i];
  nrf_bloque(W_REGISTER | reg, al_reves, 5, false);
}

// =====================================================================
// 3. Configuración común a los dos lados
// =====================================================================
// Devuelve false si el chip no responde por SPI.
bool nrf_iniciar() {
  pinMode(PIN_CE, OUTPUT);
  pinMode(PIN_CSN, OUTPUT);
  pinMode(PIN_IRQ, INPUT_PULLUP);
  ce(LOW);
  csn(HIGH);
  SPI.begin();
  espera_ms(100);                       // arranque del chip tras darle energía

  // Prueba de SPI: SETUP_AW se escribe con 01 y se lee; luego con 11 (5 bytes).
  nrf_escribir(SETUP_AW, 0x01);
  if (nrf_leer(SETUP_AW) != 0x01) return false;
  nrf_escribir(SETUP_AW, 0x03);         // direcciones de 5 bytes
  if (nrf_leer(SETUP_AW) != 0x03) return false;

  nrf_escribir(CONFIG, 0x0C);           // CRC de 2 bytes, apagado (PWR_UP = 0)
  nrf_escribir(SETUP_RETR, 0x1F);       // ARD = 500 us, ARC = 15 reintentos
  nrf_escribir(RF_CH, CANAL);           // 2476 MHz
  nrf_escribir(RF_SETUP, 0x26);         // 250 kbps, 0 dBm (alcance máximo)
  nrf_escribir(DYNPD, 0x00);            // largo fijo
  nrf_escribir(FEATURE, 0x00);
  nrf_comando(FLUSH_TX);
  nrf_comando(FLUSH_RX);
  nrf_escribir(STATUS, 0x70);           // borra RX_DR, TX_DS y MAX_RT (se borran con 1)
  return true;
}

// Imprime los registros en hexadecimal, para comparar con la revista.
void nrf_mostrar_registros() {
  const uint8_t regs[] = {CONFIG, EN_AA, EN_RXADDR, SETUP_AW, SETUP_RETR,
                          RF_CH, RF_SETUP, STATUS, RX_PW_P1, FIFO_STATUS};
  const char *nombres[] = {"CONFIG     ", "EN_AA      ", "EN_RXADDR  ",
                           "SETUP_AW   ", "SETUP_RETR ", "RF_CH      ",
                           "RF_SETUP   ", "STATUS     ", "RX_PW_P1   ",
                           "FIFO_STATUS"};
  for (uint8_t i = 0; i < sizeof(regs); i++) {
    uint8_t v = nrf_leer(regs[i]);
    Serial.print("  ");
    Serial.print(nombres[i]);
    Serial.print(" = 0x");
    if (v < 0x10) Serial.print('0');
    Serial.println(v, HEX);
  }
}
