// transmisor_r2.ino: transmisor que también RECIBE órdenes del receptor.
// Entrega 03 de la serie Moray. Va con receptor_central.ino.
// transmisor_r1 y transmisor_r2 son iguales salvo la línea SOY: 1 o 2.
// Cada 2 s envía un mensaje con temperatura y humedad (simuladas, sin sensor),
// y cada 250 ms una pregunta corta, "?", de 1 byte.
// Si el receptor tiene una orden para este transmisor, viaja dentro del acuse
// de recibo (ACK payload). Órdenes: D5, D6 o D7 cambian ese LED; "apagar" los
// apaga. LEDs en D5, D6 y D7 con resistencia de 220 a 330 ohm a GND.
// Monitor serie a 115200 baudios, con "Nueva línea".
#include "nrf24.h"

const uint8_t SOY = 2;                 // número de este transmisor: 1 a 3
uint8_t mi_dir[5];                     // HUM01, HUM02...: el último carácter es SOY

struct Mensaje {          // 16 bytes = ANCHO, en el aire el byte bajo primero
  uint16_t numero;        // 2 bytes: cuenta los mensajes
  int16_t  temp;          // 2 bytes: temperatura en décimas de °C (235 = 23.5 °C)
  uint8_t  humedad;       // 1 byte:  humedad relativa en %
  char     texto[11];     // 11 bytes: orden o texto, 10 letras y un 0 al final
};                        // 2 + 2 + 1 + 11 = 16 bytes

Mensaje msg;
char pendiente[11] = "";               // texto del próximo mensaje
bool hay_texto = false;                // true: enviar ya, sin esperar los 2 s
uint8_t largo = 0;
int16_t temp_sim = 205 + 20 * SOY;                 // temperatura simulada, en décimas de °C
uint8_t hum_sim = 60;                  // humedad simulada, en %
char linea[11];
char orden[33];                        // respuesta del receptor: hasta 32 bytes
unsigned long ultimo_mensaje = 0, ultima_pregunta = 0;
const uint8_t LEDS[3] = {5, 6, 7};

void modo_tx() {
  memcpy(mi_dir, DIRECCION, 5);
  mi_dir[4] = '0' + SOY;               // cambia solo el último carácter
  // Con respuesta en el ACK, la espera debe alcanzar para un ACK con datos:
  // 0x5F, 0x9F o 0xDF (1500, 2500 o 3500 us), distinta en cada transmisor.
  nrf_escribir(SETUP_RETR, ((SOY * 4 + 1) << 4) | 0x0F);
  nrf_escribir(EN_AA, 0x01);           // auto-ACK en el tubo 0
  nrf_escribir(EN_RXADDR, 0x01);       // tubo 0 abierto: por ahí llega el ACK
  nrf_escribir(DYNPD, 0x01);           // largo dinámico en el tubo 0
  nrf_escribir(FEATURE, 0x06);         // EN_DPL = 1 y EN_ACK_PAY = 1
  nrf_direccion(TX_ADDR, mi_dir);
  nrf_direccion(RX_ADDR_P0, mi_dir);
  nrf_escribir(CONFIG, 0x0E);          // CRC 2 bytes, PWR_UP = 1, PRIM_RX = 0
  espera_ms(2);
}

// Envía n bytes y espera el resultado. Devuelve STATUS, o 0 si IRQ no bajó.
uint8_t enviar(const void *datos, uint8_t n) {
  nrf_escribir(STATUS, 0x70);
  nrf_bloque(W_TX_PAYLOAD, (uint8_t *)datos, n, false);
  ce(HIGH);
  espera_us(15);
  ce(LOW);
  unsigned long t0 = millis();
  while (digitalRead(PIN_IRQ) == HIGH) {
    if (millis() - t0 > 100) {         // 100 ms sin respuesta: algo anda mal
      nrf_comando(FLUSH_TX);
      return 0;
    }
  }
  uint8_t st = nrf_comando(NOP);
  nrf_escribir(STATUS, 0x70);          // suelta la línea IRQ
  if (!(st & TX_DS)) nrf_comando(FLUSH_TX);   // MAX_RT: descarta el paquete
  return st;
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
  } else return;                       // no es una orden para los LEDs
  // Confirma al receptor en el próximo mensaje: "ok D5"
  strcpy(pendiente, "ok ");
  strncat(pendiente, t, sizeof(pendiente) - 4);
  hay_texto = true;
}

// Si el ACK trajo una respuesta, quedó en la FIFO de recepción (tubo 0).
void leer_respuestas() {
  while (!(nrf_leer(FIFO_STATUS) & 0x01)) {     // mientras RX_EMPTY = 0
    uint8_t n;
    nrf_bloque(R_RX_PL_WID, &n, 1, true);       // ¿cuántos bytes trae?
    if (n == 0 || n > 32) {                     // largo imposible: se descarta
      nrf_comando(FLUSH_RX);
      return;
    }
    nrf_bloque(R_RX_PAYLOAD, (uint8_t *)orden, n, true);
    orden[n] = 0;
    Serial.print(F("  orden del receptor: \""));
    Serial.print(orden);
    Serial.println(F("\""));
    obedecer(orden);
  }
}

// SIMULADO: no hay sensor. La temperatura y la humedad cambian un poco en cada
// mensaje, como lo harían en una habitación. En el proyecto final, aquí se
// leerá el sensor real, y lo demás del programa queda igual.
void medir(Mensaje *m) {
  temp_sim = constrain(temp_sim + random(-2, 3), 180, 300);   // ±0.2 °C, 18 a 30 °C
  hum_sim  = constrain(hum_sim + random(-1, 2), 40, 80);      // ±1 %, 40 a 80 %
  m->temp = temp_sim;
  m->humedad = hum_sim;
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
  randomSeed(analogRead(A0));          // A0 al aire: una semilla distinta en cada placa
  for (uint8_t i = 0; i < 3; i++) pinMode(LEDS[i], OUTPUT);
  Serial.print(F("TRANSMISOR "));
  Serial.print(SOY);
  Serial.println(F(" con respuestas  canal 76  250 kbps"));
  if (!nrf_iniciar()) {
    Serial.println(F("ERROR: el chip no responde por SPI. Revisa cables y 3.3 V."));
    while (true) {}
  }
  modo_tx();
  Serial.println(F("Listo. Escribe un texto y Enter para enviarlo."));
}

void loop() {
  while (Serial.available()) {
    char c = Serial.read();
    if (c == '\n' || c == '\r') {
      if (largo > 0) {
        linea[largo] = 0;
        strcpy(pendiente, linea);
        hay_texto = true;
        largo = 0;
      }
    } else if (largo < 10) {
      linea[largo++] = c;
    }
  }

  if (hay_texto || millis() - ultimo_mensaje >= 2000) {
    // Mensaje con datos: 16 bytes
    ultimo_mensaje = millis();
    ultima_pregunta = millis();
    msg.numero++;
    medir(&msg);                         // temperatura y humedad (simuladas)
    memset(msg.texto, 0, sizeof(msg.texto));
    strcpy(msg.texto, pendiente);
    pendiente[0] = 0;
    hay_texto = false;
    uint8_t st = enviar(&msg, ANCHO);
    Serial.print(F("#"));
    Serial.print(msg.numero);
    Serial.print(F("  "));
    imprimir_medida(msg.temp, msg.humedad);
    if (msg.texto[0]) {
      Serial.print(F("  \""));
      Serial.print(msg.texto);
      Serial.print(F("\""));
    }
    Serial.print(F("  "));
    if (st & TX_DS)  Serial.println(F("ACK recibido"));
    else if (st)     Serial.println(F("SIN ACK"));
    else             Serial.println(F("ERROR: IRQ no bajó. Revisa el cable de IRQ (D2)."));
    leer_respuestas();
  } else if (millis() - ultima_pregunta >= 250) {
    // Pregunta corta, sin imprimir nada: "¿hay algo para mí?"
    ultima_pregunta = millis();
    const char pregunta = '?';
    enviar(&pregunta, 1);
    leer_respuestas();
  }
}
