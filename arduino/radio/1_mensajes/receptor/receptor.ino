// receptor.ino: lado que escucha (PRX), con acuse de recibo (ACK) y tres LEDs.
// Entrega 03 de la serie Moray.
// Muestra la temperatura y la humedad de cada paquete que llega y avisa si se
// saltó algún número.
// LEDs en D5, D6 y D7, cada uno con una resistencia de 220 a 330 ohm a GND.
// Si el texto que llega es D5, D6 o D7, ese LED cambia de estado.
// Si llega "apagar", se apagan los tres. Monitor serie a 115200 baudios.
#include "nrf24.h"

struct Mensaje {          // el mismo molde que en el transmisor
  uint16_t numero;        // 2 bytes: cuenta los mensajes
  int16_t  temp;          // 2 bytes: temperatura en décimas de °C (235 = 23.5 °C)
  uint8_t  humedad;       // 1 byte:  humedad relativa en %
  char     texto[11];     // 11 bytes: orden o texto, 10 letras y un 0 al final
};                        // 2 + 2 + 1 + 11 = 16 bytes

Mensaje msg;
uint16_t esperado = 0;
bool primero = true;
const uint8_t LEDS[3] = {5, 6, 7};

void modo_rx() {
  nrf_escribir(EN_AA, 0x02);           // auto-ACK en el tubo 1
  nrf_escribir(EN_RXADDR, 0x02);       // solo el tubo 1 abierto
  nrf_direccion(RX_ADDR_P1, DIRECCION);   // HUM01 en el tubo 1
  nrf_escribir(RX_PW_P1, ANCHO);       // 16 bytes por paquete
  nrf_escribir(CONFIG, 0x0F);          // CRC 2 bytes, PWR_UP = 1, PRIM_RX = 1
  espera_ms(2);                        // Tpd2stby
  ce(HIGH);                            // CE alto todo el tiempo: escuchando
  espera_us(130);                      // Tstby2a
}

void cambiar_led(uint8_t pin) {
  digitalWrite(pin, !digitalRead(pin));          // invierte el estado
  Serial.print(F("  LED D"));
  Serial.print(pin);
  Serial.println(digitalRead(pin) ? F(" prendido") : F(" apagado"));
}

// Un texto es un arreglo de char: se compara con strcasecmp, nunca con ==.
// strcasecmp no distingue mayúsculas: "d5" y "D5" valen igual.
void obedecer(const char *t) {
  if      (strcasecmp(t, "D5") == 0) cambiar_led(5);
  else if (strcasecmp(t, "D6") == 0) cambiar_led(6);
  else if (strcasecmp(t, "D7") == 0) cambiar_led(7);
  else if (strcasecmp(t, "apagar") == 0) {
    for (uint8_t i = 0; i < 3; i++) digitalWrite(LEDS[i], LOW);
    Serial.println(F("  LEDs apagados"));
  }
}

// Escribe "23.5 °C  61 %" en el monitor serie.
void imprimir_medida(int16_t t, uint8_t h) {
  if (t < 0) {
    Serial.print('-');
    t = -t;
  }
  Serial.print(t / 10);
  Serial.print('.');
  Serial.print(t % 10);
  Serial.print(F(" °C  "));
  Serial.print(h);
  Serial.print(F(" %"));
}

void setup() {
  Serial.begin(115200);
  for (uint8_t i = 0; i < 3; i++) pinMode(LEDS[i], OUTPUT);
  Serial.println(F("RECEPTOR nRF24L01+  canal 76 (2476 MHz)  250 kbps"));
  if (!nrf_iniciar()) {
    Serial.println(F("ERROR: el chip no responde por SPI. Revisa cables y 3.3 V."));
    while (true) {}
  }
  modo_rx();
  nrf_mostrar_registros();
  Serial.println(F("Escuchando..."));
}

void loop() {
  if (digitalRead(PIN_IRQ) == HIGH) return;     // nada nuevo

  uint8_t st = nrf_comando(NOP);
  uint8_t tubo = (st >> 1) & 0x07;               // RX_P_NO
  while (!(nrf_leer(FIFO_STATUS) & 0x01)) {      // mientras RX_EMPTY = 0
    nrf_bloque(R_RX_PAYLOAD, (uint8_t *)&msg, ANCHO, true);
    msg.texto[10] = 0;                           // por si llega basura
    if (!primero && msg.numero != esperado) {     // se saltó algún número
      if (msg.numero < esperado) {
        Serial.println(F("  (el transmisor se reinició)"));
      } else if (msg.numero - esperado == 1) {
        Serial.print(F("  (no llegó el #"));
        Serial.print(esperado);
        Serial.println(F(")"));
      } else {
        Serial.print(F("  (no llegaron del #"));
        Serial.print(esperado);
        Serial.print(F(" al #"));
        Serial.print(msg.numero - 1);
        Serial.println(F(")"));
      }
    }
    primero = false;
    esperado = msg.numero + 1;
    Serial.print(F("tubo "));
    Serial.print(tubo);
    Serial.print(F("  #"));
    Serial.print(msg.numero);
    Serial.print(F("  "));
    imprimir_medida(msg.temp, msg.humedad);
    if (msg.texto[0]) {
      Serial.print(F("  \""));
      Serial.print(msg.texto);
      Serial.print(F("\""));
    }
    Serial.println();
    obedecer(msg.texto);
  }
  nrf_escribir(STATUS, RX_DR);                   // suelta la línea IRQ
}
