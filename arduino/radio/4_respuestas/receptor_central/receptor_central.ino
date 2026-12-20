// receptor_central.ino: receptor que también MANDA órdenes a los transmisores.
// Entrega 03 de la serie Moray. Va con transmisor_r1 y transmisor_r2.
// Escucha a HUM01 (tubo 1) y HUM02 (tubo 2). En el monitor serie escribe:
//   T1 D5      deja la orden "D5" para el transmisor 1
//   T2 apagar  deja la orden "apagar" para el transmisor 2
//   borrar     descarta las órdenes que aún no salieron
// La orden queda en espera y viaja dentro del acuse (ACK payload) del próximo
// paquete que llegue de ese transmisor. Monitor serie a 115200, "Nueva línea".
#include "nrf24.h"

struct Mensaje {          // el mismo molde que en el transmisor
  uint16_t numero;        // 2 bytes: cuenta los mensajes
  int16_t  temp;          // 2 bytes: temperatura en décimas de °C (235 = 23.5 °C)
  uint8_t  humedad;       // 1 byte:  humedad relativa en %
  char     texto[11];     // 11 bytes: orden o texto, 10 letras y un 0 al final
};                        // 2 + 2 + 1 + 11 = 16 bytes

uint8_t datos[33];                     // lo que llega: hasta 32 bytes
bool en_espera[6];                     // hay una orden esperando en ese tubo
char linea[40];
uint8_t largo = 0;

void modo_rx() {
  nrf_escribir(EN_AA, 0x06);           // auto-ACK en los tubos 1 y 2
  nrf_escribir(EN_RXADDR, 0x06);       // tubos 1 y 2 abiertos
  nrf_escribir(DYNPD, 0x06);           // largo dinámico en los tubos 1 y 2
  nrf_escribir(FEATURE, 0x06);         // EN_DPL = 1 y EN_ACK_PAY = 1
  nrf_direccion(RX_ADDR_P1, DIRECCION);   // tubo 1: HUM01
  nrf_escribir(RX_ADDR_P2, '2');       // tubo 2: HUM02
  nrf_escribir(CONFIG, 0x0F);          // CRC 2 bytes, PWR_UP = 1, PRIM_RX = 1
  espera_ms(2);
  ce(HIGH);
  espera_us(130);
}

// "T1 D5": deja "D5" en la cola de respuestas del tubo 1.
void dejar_orden(char *t) {
  if (strcasecmp(t, "borrar") == 0) {
    nrf_comando(FLUSH_TX);             // vacía la cola de respuestas
    for (uint8_t i = 0; i < 6; i++) en_espera[i] = false;
    Serial.println(F("Órdenes pendientes borradas"));
    return;
  }
  uint8_t tubo = t[1] - '0';
  if ((t[0] != 'T' && t[0] != 't') || tubo < 1 || tubo > 2 || t[2] != ' ') {
    Serial.println(F("Escribe T1 o T2, un espacio y la orden. Ej.: T1 D5"));
    return;
  }
  char *orden = t + 3;
  uint8_t n = strlen(orden);
  if (n == 0 || n > 32) return;
  if (nrf_leer(FIFO_STATUS) & 0x20) {  // TX_FULL: ya hay 3 respuestas esperando
    Serial.println(F("La cola de respuestas está llena (3). Escribe borrar."));
    return;
  }
  nrf_bloque(W_ACK_PAYLOAD | tubo, (uint8_t *)orden, n, false);
  en_espera[tubo] = true;
  Serial.print(F("Orden para T"));
  Serial.print(tubo);
  Serial.print(F(" en espera: \""));
  Serial.print(orden);
  Serial.println(F("\""));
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
  Serial.println(F("RECEPTOR central con respuestas  canal 76  250 kbps"));
  if (!nrf_iniciar()) {
    Serial.println(F("ERROR: el chip no responde por SPI. Revisa cables y 3.3 V."));
    while (true) {}
  }
  modo_rx();
  Serial.println(F("Escuchando a T1 y T2. Escribe T1 D5, T2 D6, ... o borrar."));
}

void loop() {
  // 1. Lo que escribes en el monitor serie
  while (Serial.available()) {
    char c = Serial.read();
    if (c == '\n' || c == '\r') {
      if (largo > 0) {
        linea[largo] = 0;
        dejar_orden(linea);
        largo = 0;
      }
    } else if (largo < sizeof(linea) - 1) {
      linea[largo++] = c;
    }
  }

  // 2. Lo que llega por radio
  if (digitalRead(PIN_IRQ) == HIGH) return;
  while (!(nrf_leer(FIFO_STATUS) & 0x01)) {      // mientras RX_EMPTY = 0
    uint8_t tubo = (nrf_comando(NOP) >> 1) & 0x07;
    uint8_t n;
    nrf_bloque(R_RX_PL_WID, &n, 1, true);       // largo de este paquete
    if (n == 0 || n > 32 || tubo > 5) {
      nrf_comando(FLUSH_RX);
      break;
    }
    nrf_bloque(R_RX_PAYLOAD, datos, n, true);
    if (n == ANCHO) {                            // un mensaje con datos
      Mensaje *m = (Mensaje *)datos;
      m->texto[10] = 0;
      Serial.print(F("T"));
      Serial.print(tubo);
      Serial.print(F("  #"));
      Serial.print(m->numero);
      Serial.print(F("  "));
      imprimir_medida(m->temp, m->humedad);
      if (m->texto[0]) {
        Serial.print(F("  \""));
        Serial.print(m->texto);
        Serial.print(F("\""));
      }
      Serial.println();
    }                                            // n == 1: la pregunta "?"
    if (en_espera[tubo]) {
      // El acuse de este paquete ya salió, y llevaba la orden.
      en_espera[tubo] = false;
      Serial.print(F("  (la orden para T"));
      Serial.print(tubo);
      Serial.println(F(" salió en el acuse)"));
    }
  }
  nrf_escribir(STATUS, RX_DR);
}
