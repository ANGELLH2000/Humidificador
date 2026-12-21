// luz_bh1750.ino - Moray, entrega 05, capítulo 1.
// Lee el BH1750 (módulo GY-302) por I2C hecho a mano (i2c.h), cada segundo.
// Muestra el número N que llega, la iluminancia en lux, una estimación del
// flujo de fotones (PPFD, solo para luz del sol) y la luz acumulada (DLI).
// Conexión (Uno o Nano): VCC -> 5 V, GND -> GND, SCL -> A5, SDA -> A4,
// ADDR suelto (dirección 0x23). Revisa el voltaje del bus (sección 1.3).
// Monitor serie a 115200 baudios. Teclas:
//   s = cambia entre luz normal (MTreg 69, hasta ~54 600 lx) y sol directo
//       (MTreg 31, hasta ~121 500 lx)
//   r = pone en cero la luz acumulada
#include "i2c.h"

#define BH_DIR        0x23   // ADDR suelto o a GND (0x5C si ADDR va a VCC)
#define BH_ENCENDER   0x01
#define BH_CONTINUO_H 0x10   // medición continua, resolución de 1 lx

uint8_t bh_dir = BH_DIR;
uint8_t mtreg = 69;          // tiempo de medición; 69 es el de fábrica

const unsigned long CADA_MS = 1000;
unsigned long ultima = 0;
float dli = 0;               // mol/m² acumulados desde el arranque o la tecla r

// Manda un byte de orden al BH1750.
bool bh_orden(uint8_t orden) {
  i2c_start();
  bool ok = i2c_escribir(bh_dir << 1);
  ok = ok && i2c_escribir(orden);
  i2c_stop();
  return ok;
}

// Lee los dos bytes de la medición: primero el alto, después el bajo.
bool bh_leer(uint16_t *n) {
  i2c_start();
  if (!i2c_escribir((bh_dir << 1) | 1)) { i2c_stop(); return false; }
  uint8_t alto = i2c_leer(true);    // ACK: quiero otro byte
  uint8_t bajo = i2c_leer(false);   // NACK: es el último
  i2c_stop();
  *n = ((uint16_t)alto << 8) | bajo;
  return true;
}

// Cambia MTreg: dos órdenes, 01000 + 3 bits altos y 011 + 5 bits bajos.
void bh_mtreg(uint8_t mt) {
  bh_orden(0x40 | (mt >> 5));
  bh_orden(0x60 | (mt & 0x1F));
  bh_orden(BH_CONTINUO_H);           // vuelve a empezar la medición
  mtreg = mt;
  espera_ms(200);                    // la primera medición con el tiempo nuevo
}

// Ecuación (1.2): E = N / 1.2 * 69 / MTreg
float a_lux(uint16_t n) { return n / 1.2 * 69.0 / mtreg; }

void setup() {
  Serial.begin(115200);
  i2c_iniciar();
  Serial.println(F("Moray - luz con el BH1750"));
  Serial.println(F("Teclas: s = modo sol directo, r = borrar luz acumulada"));
  if (i2c_responde(0x23)) {
    bh_dir = 0x23;
    Serial.println(F("Direccion 0x23: responde (ACK)"));
  } else if (i2c_responde(0x5C)) {
    bh_dir = 0x5C;
    Serial.println(F("Direccion 0x5C: responde (ADDR va a VCC)"));
  } else {
    Serial.println(F("Nadie responde en 0x23 ni en 0x5C: revisa cables y voltaje."));
  }
  bh_orden(BH_ENCENDER);
  bh_orden(BH_CONTINUO_H);
  espera_ms(180);                    // tiempo máximo de una medición
}

void loop() {
  if (Serial.available()) {
    char c = Serial.read();
    if (c == 's') {
      bh_mtreg(mtreg == 69 ? 31 : 69);
      Serial.println(mtreg == 31 ? F("Modo sol directo (MTreg = 31)")
                                 : F("Modo normal (MTreg = 69)"));
    } else if (c == 'r') {
      dli = 0;
      Serial.println(F("Luz acumulada en cero"));
    }
  }
  if (millis() - ultima < CADA_MS) return;
  ultima = millis();

  uint16_t n;
  if (!bh_leer(&n)) {
    Serial.println(F("El BH1750 no contesta."));
    return;
  }
  float lux = a_lux(n);
  float ppfd = 0.0185 * lux;                 // ecuación (1.3), luz del sol
  dli += ppfd * (CADA_MS / 1000.0) / 1e6;    // ecuación (1.4), un paso por lectura

  Serial.print(F("N = "));
  Serial.print(n);
  Serial.print(F("   luz = "));
  Serial.print(lux, 0);
  Serial.print(F(" lx   PPFD ~ "));
  Serial.print(ppfd, 1);
  Serial.print(F(" umol/m2/s   acumulado = "));
  Serial.print(dli, 4);
  Serial.print(F(" mol/m2"));
  if (n == 65535) Serial.print(F("   SATURADO: usa la tecla s"));
  Serial.println();
}
