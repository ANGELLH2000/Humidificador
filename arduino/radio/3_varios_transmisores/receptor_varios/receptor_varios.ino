// receptor_varios.ino: un receptor que escucha a dos transmisores a la vez.
// Entrega 03 de la serie Moray. Va con transmisor_1 y transmisor_2.
// El chip tiene 6 tubos (MultiCeiver). Aquí se abren dos:
//   tubo 1 = HUM01 (transmisor 1)    tubo 2 = HUM02 (transmisor 2)
// Los tubos 2 a 5 comparten los 4 primeros caracteres con el tubo 1 y solo
// guardan el último. Para un tercer transmisor: RX_ADDR_P3 = '3', RX_PW_P3 = 16,
// y el bit 3 en EN_AA y EN_RXADDR (0x0E).
// Muestra de quién llegó cada paquete. LEDs en D5, D6 y D7 como en receptor.ino.
#include "nrf24.h"

struct Mensaje {          // el mismo molde que en el transmisor
  uint16_t numero;        // 2 bytes: cuenta los mensajes
  int16_t  temp;          // 2 bytes: temperatura en décimas de °C (235 = 23.5 °C)
  uint8_t  humedad;       // 1 byte:  humedad relativa en %
  char     texto[11];     // 11 bytes: orden o texto, 10 letras y un 0 al final
};                        // 2 + 2 + 1 + 11 = 16 bytes

Mensaje msg;
uint16_t esperado[6];                  // un contador por tubo
bool primero[6] = {true, true, true, true, true, true};
const uint8_t LEDS[3] = {5, 6, 7};

void modo_rx() {
  nrf_escribir(EN_AA, 0x06);           // auto-ACK en los tubos 1 y 2 (0000 0110)
  nrf_escribir(EN_RXADDR, 0x06);       // tubos 1 y 2 abiertos
  nrf_direccion(RX_ADDR_P1, DIRECCION);   // tubo 1: HUM01, los 5 caracteres
  nrf_escribir(RX_ADDR_P2, '2');       // tubo 2: solo el último, queda HUM02
  nrf_escribir(RX_PW_P1, ANCHO);       // 16 bytes en cada tubo abierto
  nrf_escribir(RX_PW_P2, ANCHO);
  nrf_escribir(CONFIG, 0x0F);          // CRC 2 bytes, PWR_UP = 1, PRIM_RX = 1
  espera_ms(2);
  ce(HIGH);
  espera_us(130);
}

void cambiar_led(uint8_t pin) {
  digitalWrite(pin, !digitalRead(pin));
  Serial.print(F("  LED D"));
  Serial.print(pin);
  Serial.println(digitalRead(pin) ? F(" prendido") : F(" apagado"));
}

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
  Serial.println(F("RECEPTOR de varios transmisores  canal 76  250 kbps"));
  if (!nrf_iniciar()) {
    Serial.println(F("ERROR: el chip no responde por SPI. Revisa cables y 3.3 V."));
    while (true) {}
  }
  modo_rx();
  Serial.println(F("Escuchando a HUM01 (tubo 1) y HUM02 (tubo 2)..."));
}

void loop() {
  if (digitalRead(PIN_IRQ) == HIGH) return;

  // Cada paquete puede venir de un tubo distinto: se mira RX_P_NO antes de cada uno.
  while (!(nrf_leer(FIFO_STATUS) & 0x01)) {
    uint8_t tubo = (nrf_comando(NOP) >> 1) & 0x07;   // RX_P_NO del primero en la FIFO
    nrf_bloque(R_RX_PAYLOAD, (uint8_t *)&msg, ANCHO, true);
    msg.texto[10] = 0;
    if (tubo > 5) continue;
    if (!primero[tubo] && msg.numero > esperado[tubo]) {
      Serial.print(F("  (de T"));
      Serial.print(tubo);
      Serial.print(F(" no llegó el #"));
      Serial.print(esperado[tubo]);
      if (msg.numero - esperado[tubo] > 1) {
        Serial.print(F(" al #"));
        Serial.print(msg.numero - 1);
      }
      Serial.println(F(")"));
    }
    primero[tubo] = false;
    esperado[tubo] = msg.numero + 1;
    Serial.print(F("T"));
    Serial.print(tubo);
    Serial.print(F(" (tubo "));
    Serial.print(tubo);
    Serial.print(F(")  #"));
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
  nrf_escribir(STATUS, RX_DR);
}
