// receptor_potencia.ino: mide qué tan fuerte llega la señal.
// Revista 02 de la serie Humidificador. Va con transmisor_potencia.ino,
// que alterna P-18, P-12, P-6 y P0 cada 250 ms.
// Cada 2 segundos imprime UNA línea con el resumen y muestra el nivel en los
// LEDs de D5, D6 y D7, como una barrita. Monitor serie a 115200 baudios.
// Funciona sin ACK (EN_AA = 0x00 en los dos lados): el ACK borra RPD.
#include "nrf24.h"

struct Mensaje {          // el mismo molde que en el transmisor
  uint16_t numero;
  char texto[14];
};

Mensaje msg;
const char *NOMBRE[4] = {"P-18", "P-12", "P-6", "P0"};
const uint8_t LEDS[3] = {5, 6, 7};
uint8_t llegaron[4] = {0, 0, 0, 0};
uint8_t fuertes[4]  = {0, 0, 0, 0};
uint8_t barra = 0;                     // LEDs encendidos: 0 a 3
bool debil = false;                    // llega, pero por debajo de -64 dBm
unsigned long inicio = 0;
const unsigned long VENTANA = 2000;    // 2 s = dos vueltas de las 4 potencias

void modo_rx() {
  nrf_escribir(EN_AA, 0x00);           // SIN ACK: el ACK borra RPD antes de leerlo
  nrf_escribir(EN_RXADDR, 0x02);
  nrf_direccion(RX_ADDR_P1, DIRECCION);   // HUM01 en el tubo 1
  nrf_escribir(RX_PW_P1, ANCHO);
  nrf_escribir(CONFIG, 0x0F);
  espera_ms(2);
  ce(HIGH);
  espera_us(130);
}

// F = llegó fuerte, d = llegó débil, - = no llegó
char marca(uint8_t i) {
  if (llegaron[i] == 0) return '-';
  if (fuertes[i] * 2 >= llegaron[i]) return 'F';
  return 'd';
}

void resumen() {
  for (uint8_t i = 0; i < 4; i++) {
    Serial.print(NOMBRE[i]);
    Serial.print(':');
    Serial.print(marca(i));
    for (uint8_t k = strlen(NOMBRE[i]); k < 6; k++) Serial.print(' ');
  }
  int8_t f = -1;                         // potencia más baja que llega fuerte
  for (uint8_t i = 0; i < 4; i++) {
    if (marca(i) == 'F') { f = i; break; }
  }
  bool alguno = llegaron[0] || llegaron[1] || llegaron[2] || llegaron[3];
  debil = false;
  Serial.print(F("->  "));
  if (f == 0)      { barra = 3; Serial.println(F("MUY FUERTE   (mas de -46 dBm)   [####]")); }
  else if (f == 1) { barra = 3; Serial.println(F("FUERTE       (-52 a -46 dBm)    [### ]")); }
  else if (f == 2) { barra = 2; Serial.println(F("MEDIA        (-58 a -52 dBm)    [##  ]")); }
  else if (f == 3) { barra = 1; Serial.println(F("JUSTA        (-64 a -58 dBm)    [#   ]")); }
  else if (alguno) {
    barra = 0;
    debil = true;
    if (llegaron[0]) Serial.println(F("DEBIL, con margen (menos de -64 dBm)  [.   ]"));
    else             Serial.println(F("DEBIL, al limite  (menos de -64 dBm)  [.   ]"));
  } else           { barra = 0; Serial.println(F("SIN SENAL")); }
  for (uint8_t i = 0; i < 4; i++) { llegaron[i] = 0; fuertes[i] = 0; }
}

// Barrita: 1, 2 o 3 LEDs encendidos. Débil: D5 parpadea. Sin señal: todo apagado.
void mostrar_leds() {
  bool parpadeo = (millis() / 250) % 2;
  for (uint8_t i = 0; i < 3; i++) {
    bool on = (i < barra) || (debil && i == 0 && parpadeo);
    digitalWrite(LEDS[i], on);
  }
}

void setup() {
  Serial.begin(115200);
  for (uint8_t i = 0; i < 3; i++) pinMode(LEDS[i], OUTPUT);
  Serial.println(F("RECEPTOR - medidor de senal  canal 76  250 kbps"));
  if (!nrf_iniciar()) {
    Serial.println(F("ERROR: el chip no responde por SPI. Revisa cables y 3.3 V."));
    while (true) {}
  }
  modo_rx();
  Serial.println(F("Cada 2 s:  F = llego fuerte   d = llego debil   - = no llego"));
  Serial.println();
  inicio = millis();
}

void loop() {
  if (digitalRead(PIN_IRQ) == LOW) {
    bool fuerte = nrf_leer(RPD) & 0x01;   // más de -64 dBm
    while (!(nrf_leer(FIFO_STATUS) & 0x01)) {
      nrf_bloque(R_RX_PAYLOAD, (uint8_t *)&msg, ANCHO, true);
      msg.texto[13] = 0;
      for (uint8_t i = 0; i < 4; i++) {
        if (strcmp(msg.texto, NOMBRE[i]) == 0) {   // textos: strcmp, nunca ==
          if (llegaron[i] < 255) llegaron[i]++;
          if (fuerte && fuertes[i] < 255) fuertes[i]++;
        }
      }
    }
    nrf_escribir(STATUS, RX_DR);
  }
  if (millis() - inicio >= VENTANA) {
    inicio = millis();
    resumen();
  }
  mostrar_leds();
}
