// transmisor_1.ino: uno de varios transmisores que hablan con un mismo receptor.
// Entrega 03 de la serie Moray. Va con receptor_varios.ino.
// transmisor_1 y transmisor_2 son iguales salvo la línea SOY: 1 o 2.
// Cada segundo envía un paquete de 16 bytes: número, temperatura y humedad
// (simuladas, sin sensor) y un texto corto.
// Si escribes un texto en el monitor serie y presionas Enter, lo envía en ese
// momento. Con el receptor de los LEDs, escribe D5, D6 o D7 para cambiar un LED.
// Monitor serie a 115200 baudios, con "Nueva línea".
#include "nrf24.h"

const uint8_t SOY = 1;                 // número de este transmisor: 1 a 4
uint8_t mi_dir[5];                     // HUM01, HUM02...: el último carácter es SOY

struct Mensaje {          // 16 bytes = ANCHO, en el aire el byte bajo primero
  uint16_t numero;        // 2 bytes: cuenta los mensajes
  int16_t  temp;          // 2 bytes: temperatura en décimas de °C (235 = 23.5 °C)
  uint8_t  humedad;       // 1 byte:  humedad relativa en %
  char     texto[11];     // 11 bytes: orden o texto, 10 letras y un 0 al final
};                        // 2 + 2 + 1 + 11 = 16 bytes

Mensaje msg;
char pendiente[11] = "";               // texto que irá en el próximo paquete
bool hay_texto = false;                // true: enviar ya, sin esperar el segundo
uint8_t largo = 0;
int16_t temp_sim = 205 + 20 * SOY;                 // temperatura simulada, en décimas de °C
uint8_t hum_sim = 60;                  // humedad simulada, en %
char linea[11];
unsigned long ultimo = 0;
unsigned int enviados = 0, perdidos = 0;

void modo_tx() {
  memcpy(mi_dir, DIRECCION, 5);
  mi_dir[4] = '0' + SOY;               // cambia solo el último carácter
  // espera entre reintentos distinta en cada uno: 0x1F, 0x5F, 0x9F, 0xDF
  // (500, 1500, 2500 y 3500 us), más larga que un paquete (804 us)
  nrf_escribir(SETUP_RETR, ((SOY * 4 - 3) << 4) | 0x0F);
  nrf_escribir(EN_AA, 0x01);           // auto-ACK en el tubo 0
  nrf_escribir(EN_RXADDR, 0x01);       // tubo 0 abierto: por ahí llega el ACK
  nrf_direccion(TX_ADDR, mi_dir);         // a quién se envía: su propio tubo
  nrf_direccion(RX_ADDR_P0, mi_dir);      // el ACK vuelve con esa dirección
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
    if (millis() - t0 > 100) {         // 100 ms sin respuesta: algo anda mal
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
  Serial.print(F("TRANSMISOR "));
  Serial.print(SOY);
  Serial.println(F("  nRF24L01+  canal 76 (2476 MHz)  250 kbps"));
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
    } else if (largo < 10) {
      linea[largo++] = c;
    }
  }

  if (hay_texto || millis() - ultimo >= 1000) {
    ultimo = millis();
    msg.numero++;
    medir(&msg);                         // temperatura y humedad (simuladas)
    memset(msg.texto, 0, sizeof(msg.texto));
    strcpy(msg.texto, pendiente);
    int r = enviar(&msg);
    enviados++;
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
    pendiente[0] = 0;                   // el próximo va sin texto
    hay_texto = false;
  }
}
