// transmisor.ino: lado que envía (PTX), con acuse de recibo (ACK).
// Revista 02 de la serie Humidificador.
// Cada segundo envía un paquete de 16 bytes: número (2 bytes) y texto (14).
// Si escribes un texto en el monitor serie y presionas Enter, lo envía en ese
// momento. Con el receptor de los LEDs, escribe D5, D6 o D7 para cambiar un LED.
// Monitor serie a 115200 baudios, con "Nueva línea".
#include "nrf24.h"

struct Mensaje {          // 16 bytes = ANCHO
  uint16_t numero;        // en el aire va el byte bajo primero
  char texto[14];         // 13 letras como máximo y un 0 al final
};

Mensaje msg;
char pendiente[14] = "hola";           // texto que irá en el próximo paquete
bool hay_texto = false;                // true: enviar ya, sin esperar el segundo
uint8_t largo = 0;
char linea[14];
unsigned long ultimo = 0;
unsigned int enviados = 0, perdidos = 0;

void modo_tx() {
  nrf_escribir(EN_AA, 0x01);           // auto-ACK en el tubo 0
  nrf_escribir(EN_RXADDR, 0x01);       // tubo 0 abierto: por ahí llega el ACK
  nrf_direccion(TX_ADDR, DIRECCION);      // a quién se envía: HUM01
  nrf_direccion(RX_ADDR_P0, DIRECCION);   // para oír el ACK
  nrf_escribir(CONFIG, 0x0E);          // CRC 2 bytes, PWR_UP = 1, PRIM_RX = 0
  espera_ms(2);                        // Tpd2stby: 1.5 ms como máximo
}

// Envía un paquete y espera el resultado. Devuelve los reintentos usados,
// o -1 si se agotaron (MAX_RT), o -2 si el chip no respondió.
int enviar(Mensaje *m) {
  nrf_escribir(STATUS, 0x70);
  nrf_bloque(W_TX_PAYLOAD, (uint8_t *)m, ANCHO, false);
  ce(HIGH);
  espera_us(15);                       // pulso de CE de 10 us como mínimo
  ce(LOW);
  unsigned long t0 = millis();
  while (digitalRead(PIN_IRQ) == HIGH) {   // IRQ baja cuando hay TX_DS o MAX_RT
    if (millis() - t0 > 60) {          // 60 ms sin respuesta: algo anda mal
      nrf_comando(FLUSH_TX);
      return -2;
    }
  }
  uint8_t st = nrf_comando(NOP);       // NOP devuelve STATUS
  uint8_t intentos = nrf_leer(OBSERVE_TX) & 0x0F;   // ARC_CNT
  nrf_escribir(STATUS, 0x70);          // suelta la línea IRQ
  if (st & TX_DS) return intentos;
  nrf_comando(FLUSH_TX);               // con MAX_RT el paquete sigue en la FIFO
  return -1;
}

void setup() {
  Serial.begin(115200);
  Serial.println(F("TRANSMISOR nRF24L01+  canal 76 (2476 MHz)  250 kbps"));
  if (!nrf_iniciar()) {
    Serial.println(F("ERROR: el chip no responde por SPI. Revisa cables y 3.3 V."));
    while (true) {}
  }
  modo_tx();
  nrf_mostrar_registros();
  Serial.println(F("Listo. Escribe un texto y Enter para enviarlo."));
}

void loop() {
  // Junta lo que llegue por el monitor serie hasta el Enter.
  while (Serial.available()) {
    char c = Serial.read();
    if (c == '\n' || c == '\r') {
      if (largo > 0) {
        linea[largo] = 0;
        strcpy(pendiente, linea);
        hay_texto = true;
        largo = 0;
      }
    } else if (largo < 13) {
      linea[largo++] = c;
    }
  }

  if (hay_texto || millis() - ultimo >= 1000) {
    ultimo = millis();
    msg.numero++;
    memset(msg.texto, 0, sizeof(msg.texto));
    strcpy(msg.texto, pendiente);
    int r = enviar(&msg);
    enviados++;
    Serial.print(F("#"));
    Serial.print(msg.numero);
    Serial.print(F("  \""));
    Serial.print(msg.texto);
    Serial.print(F("\"  "));
    if (r >= 0) {
      Serial.print(F("ACK recibido, reintentos: "));
      Serial.println(r);
    } else if (r == -1) {
      perdidos++;
      Serial.print(F("SIN ACK tras 15 reintentos  (perdidos "));
      Serial.print(perdidos);
      Serial.print(F(" de "));
      Serial.print(enviados);
      Serial.println(F(")"));
    } else {
      Serial.println(F("ERROR: IRQ no bajó. Revisa el cable de IRQ (D2)."));
    }
    strcpy(pendiente, "hola");          // vuelve al texto de siempre
    hay_texto = false;
  }
}
