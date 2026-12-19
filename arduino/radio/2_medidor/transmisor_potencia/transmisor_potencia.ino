// transmisor_potencia.ino: transmisor para medir la fuerza de la señal.
// Revista 02 de la serie Humidificador. Va con receptor_potencia.ino.
// Cada 250 ms envía un paquete con una potencia distinta: -18, -12, -6 y 0 dBm,
// y escribe en el texto cuál usó ("P-18", "P-12", "P-6", "P0").
// Funciona SIN ACK: el ACK borraría el bit RPD del receptor antes de leerlo.
// Monitor serie a 115200 baudios.
#include "nrf24.h"

struct Mensaje {          // 16 bytes = ANCHO
  uint16_t numero;
  char texto[14];
};

const uint8_t POT[4] = {0x20, 0x22, 0x24, 0x26};   // 250 kbps a -18, -12, -6 y 0 dBm
const char *NOMBRE[4] = {"P-18", "P-12", "P-6", "P0"};

Mensaje msg;
uint8_t nivel = 0;
unsigned long ultimo = 0;
unsigned int vueltas = 0;

void modo_tx_sin_ack() {
  nrf_escribir(EN_AA, 0x00);           // sin ACK
  nrf_escribir(SETUP_RETR, 0x00);      // sin reintentos
  nrf_direccion(TX_ADDR, DIRECCION);      // a quién se envía: HUM01
  nrf_escribir(CONFIG, 0x0E);          // CRC 2 bytes, PWR_UP = 1, PRIM_RX = 0
  espera_ms(2);
}

// Sin ACK, TX_DS se activa apenas el paquete sale. Devuelve false si IRQ no baja.
bool enviar(Mensaje *m) {
  nrf_escribir(STATUS, 0x70);
  nrf_bloque(W_TX_PAYLOAD, (uint8_t *)m, ANCHO, false);
  ce(HIGH);
  espera_us(15);
  ce(LOW);
  unsigned long t0 = millis();
  while (digitalRead(PIN_IRQ) == HIGH) {
    if (millis() - t0 > 60) {
      nrf_comando(FLUSH_TX);
      return false;
    }
  }
  nrf_escribir(STATUS, 0x70);
  return true;
}

void setup() {
  Serial.begin(115200);
  Serial.println(F("TRANSMISOR - medidor de senal  canal 76  250 kbps  sin ACK"));
  if (!nrf_iniciar()) {
    Serial.println(F("ERROR: el chip no responde por SPI. Revisa cables y 3.3 V."));
    while (true) {}
  }
  modo_tx_sin_ack();
  Serial.println(F("Enviando P-18, P-12, P-6 y P0 cada 250 ms..."));
}

void loop() {
  if (millis() - ultimo < 250) return;
  ultimo = millis();
  msg.numero++;
  memset(msg.texto, 0, sizeof(msg.texto));
  nrf_escribir(RF_SETUP, POT[nivel]);  // potencia de este paquete
  strcpy(msg.texto, NOMBRE[nivel]);    // y su nombre en el texto
  if (!enviar(&msg)) {
    Serial.println(F("ERROR: IRQ no bajó. Revisa el cable de IRQ (D2)."));
  }
  nivel = (nivel + 1) % 4;
  if (nivel == 0) {                    // una línea por cada vuelta de 4 potencias
    vueltas++;
    Serial.print(F("vuelta "));
    Serial.print(vueltas);
    Serial.println(F(": P-18 P-12 P-6 P0 enviados"));
  }
}
