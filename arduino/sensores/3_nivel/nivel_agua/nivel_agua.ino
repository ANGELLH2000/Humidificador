// nivel_agua.ino - Moray, entrega 04, capítulo 8 (alternativa A).
// Mide la resistencia del agua entre dos electrodos con pulsos cortos que
// cambian de sentido, y decide si hay agua a la altura de las puntas.
//
// Conexión (Uno o Nano):
//   D6 --[ R_REF 10 kΩ ]--+-- A1
//                         |
//                     electrodo A        electrodo B -- D7
// En reposo D6 y D7 quedan en 0 V: por el agua no pasa corriente.
// Monitor serie a 115200 baudios.

const uint8_t PIN_R = 6;         // extremo de la resistencia de referencia
const uint8_t PIN_B = 7;         // electrodo B
const uint8_t PIN_N = A1;        // nodo: electrodo A y la resistencia
const float R_REF = 10000.0;     // ohmios; mídela con el multímetro y pon su valor
const int ESCALA = 1024;         // ADC de 10 bits

const float UMBRAL_K = 100.0;    // kΩ: por debajo, hay agua (sección 8.3)
const unsigned long CADA_MS = 2000;   // en uso real basta cada minuto
unsigned long ultima = 0;
bool hay_agua = false;

// Un par de pulsos: la mitad del tiempo en un sentido y la otra mitad al revés.
// n1 y n2 son las dos lecturas del ADC; devuelve la resistencia en ohmios
// (o -1 si es tan grande que no se puede medir: puntas al aire).
float medir(int *n1, int *n2) {
  // fase 1: D6 en alto, D7 en bajo. La corriente va de A hacia B.
  digitalWrite(PIN_R, HIGH);
  digitalWrite(PIN_B, LOW);
  delayMicroseconds(50);
  *n1 = analogRead(PIN_N);       // n1 = 1024 * Ra / (R_REF + Ra)
  // fase 2: al revés, el mismo tiempo. La carga que pasó vuelve.
  digitalWrite(PIN_R, LOW);
  digitalWrite(PIN_B, HIGH);
  delayMicroseconds(50);
  *n2 = analogRead(PIN_N);       // n2 = 1024 * R_REF / (R_REF + Ra)
  // reposo
  digitalWrite(PIN_B, LOW);

  // Las dos fases dicen lo mismo; x junta las dos en la escala de n1.
  float x = (*n1 + (ESCALA - *n2)) / 2.0;
  if (x >= ESCALA - 1) return -1;          // no pasa corriente: aire
  return R_REF * x / (ESCALA - x);
}

void setup() {
  Serial.begin(115200);
  pinMode(PIN_R, OUTPUT);
  pinMode(PIN_B, OUTPUT);
  digitalWrite(PIN_R, LOW);
  digitalWrite(PIN_B, LOW);
  Serial.println(F("Moray - nivel de agua con dos electrodos"));
}

void loop() {
  if (millis() - ultima < CADA_MS) return;
  ultima = millis();

  int n1, n2;
  float r = medir(&n1, &n2);
  // Histéresis: entra a "hay agua" bajo el umbral y sale solo por encima
  // de 1.5 veces el umbral, para que no titubee en el borde.
  if (r >= 0 && r < UMBRAL_K * 1000.0) hay_agua = true;
  else if (r < 0 || r > 1.5 * UMBRAL_K * 1000.0) hay_agua = false;

  Serial.print(F("n1 = "));  Serial.print(n1);
  Serial.print(F("  n2 = ")); Serial.print(n2);
  Serial.print(F("  R = "));
  if (r < 0) Serial.print(F("sin contacto"));
  else { Serial.print(r / 1000.0, 2); Serial.print(F(" kohm")); }
  Serial.println(hay_agua ? F("  ->  hay agua") : F("  ->  FALTA AGUA"));
}
