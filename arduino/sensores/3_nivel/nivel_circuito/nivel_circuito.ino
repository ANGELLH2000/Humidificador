// nivel_circuito.ino - Moray, entrega 04, capítulo 9 (alternativa B).
// Lee la salida digital del circuito de nivel de agua sin microcontrolador.
// La salida (J2-3) es de colector abierto: el LM393 la une a tierra o la suelta,
// y quien la sube es el pull-up interno de D5 (INPUT_PULLUP).
//   LOW  = hay agua      HIGH = falta agua (también si se suelta un cable de J2)
// Conexión (Uno o Nano): J2 +5V -> 5V, J2 GND -> GND, J2 SALIDA -> D5.
// Monitor serie a 115200 baudios.

const uint8_t PIN_NIVEL = 5;
bool anterior = false;
unsigned long ultima = 0;

void setup() {
  Serial.begin(115200);
  pinMode(PIN_NIVEL, INPUT_PULLUP);    // el pull-up de la salida está en el Arduino
  anterior = (digitalRead(PIN_NIVEL) == LOW);
  Serial.println(F("Moray - nivel de agua con circuito propio"));
  Serial.println(anterior ? F("hay agua") : F("FALTA AGUA"));
}

void loop() {
  bool hay_agua = (digitalRead(PIN_NIVEL) == LOW);
  if (hay_agua != anterior) {          // avisa apenas cambia
    anterior = hay_agua;
    Serial.println(hay_agua ? F("cambio: hay agua") : F("cambio: FALTA AGUA"));
  }
  if (millis() - ultima >= 10000) {    // y repite el estado cada 10 s
    ultima = millis();
    Serial.println(hay_agua ? F("hay agua") : F("FALTA AGUA"));
  }
}
