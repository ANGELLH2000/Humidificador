// nivel_tanque.ino - Moray, entrega 04, capítulo 8 (alternativa A), sección 8.6.
// Mide cuánta agua hay en el depósito, en %, con dos electrodos verticales
// (grafito o acero) que van desde cerca del fondo hasta arriba.
// Misma conexión que nivel_agua.ino:
//   D6 --[ R_REF ]--+-- A1 -- electrodo A      electrodo B -- D7
// Monitor serie a 115200 baudios. Al abrirlo aparecen la ayuda y el paso
// que falta, y el paso se repite cada 10 lecturas hasta terminar. Teclas:
//   v = guardar VACÍO (electrodos mojados, apenas fuera del agua)
//   l = guardar LLENO
//   m = guardar MITAD (opcional, para corregir la escala)
//   b = borrar la calibración, h = ver la ayuda
// Escala: lo que crece parejo con el nivel es la conductancia G = 1/R
// (la parte mojada de los electrodos), así que el % se calcula sobre G.

const uint8_t PIN_R = 6, PIN_B = 7, PIN_N = A1;
const float R_REF = 10000.0;          // mide tu resistencia y pon su valor
const int ESCALA = 1024;
const int MUESTRAS = 16;              // promedio de 16 pares de pulsos

// Calibración guardada, en microsiemens (-1 = falta). Al guardar un punto,
// el programa imprime la línea para copiar aquí y no perderla al apagar.
const float G_VACIO_GUARDADO = -1;
const float G_MITAD_GUARDADO = -1;
const float G_LLENO_GUARDADO = -1;

float G_vacio = G_VACIO_GUARDADO, G_mitad = G_MITAD_GUARDADO, G_lleno = G_LLENO_GUARDADO;
int lecturas = 0;                     // para repetir el paso pendiente

float medirR() {                       // ohmios, o -1 si no hay contacto
  long suma = 0;
  for (int i = 0; i < MUESTRAS; i++) {
    digitalWrite(PIN_R, HIGH); digitalWrite(PIN_B, LOW);
    delayMicroseconds(50);
    int n1 = analogRead(PIN_N);
    digitalWrite(PIN_R, LOW);  digitalWrite(PIN_B, HIGH);
    delayMicroseconds(50);
    int n2 = analogRead(PIN_N);
    digitalWrite(PIN_B, LOW);
    suma += n1 + (ESCALA - n2);
    delay(2);
  }
  float x = suma / (2.0 * MUESTRAS);
  if (x >= ESCALA - 1) return -1;
  if (x < 0.5) x = 0.5;                 // casi cortocircuito: evita dividir por cero
  return R_REF * x / (ESCALA - x);
}

float conductancia(float r) {          // microsiemens; 0 si no hay contacto
  return (r <= 0) ? 0 : 1e6 / r;
}

// % de nivel: recta entre vacío y lleno, o dos tramos si guardaste la mitad.
float porcentaje(float g) {
  if (G_vacio < 0 || G_lleno < 0 || G_lleno == G_vacio) return -1;
  float p;
  if (G_mitad > G_vacio && G_mitad < G_lleno) {
    if (g <= G_mitad) p = 50.0 * (g - G_vacio) / (G_mitad - G_vacio);
    else              p = 50.0 + 50.0 * (g - G_mitad) / (G_lleno - G_mitad);
  } else {
    p = 100.0 * (g - G_vacio) / (G_lleno - G_vacio);
  }
  return constrain(p, 0, 100);
}

void ayuda() {
  Serial.println();
  Serial.println(F("=============================================="));
  Serial.println(F(" Moray - calibracion del nivel de agua (A)"));
  Serial.println(F("=============================================="));
  Serial.println(F(" Escribe UNA letra arriba y pulsa Enter (o Enviar):"));
  Serial.println(F("   v  -> guardar VACIO (electrodos apenas fuera del agua)"));
  Serial.println(F("   l  -> guardar LLENO (tanque lleno)"));
  Serial.println(F("   m  -> guardar MITAD (opcional, corrige la escala)"));
  Serial.println(F("   b  -> borrar la calibracion y empezar de nuevo"));
  Serial.println(F("   h  -> ver esta ayuda otra vez"));
  Serial.println(F("=============================================="));
  Serial.println();
}

// Dice qué paso falta, para que no haga falta leer el código.
void siguientePaso() {
  if (G_vacio < 0) {
    Serial.println(F(">> PASO 1 de 2: baja el agua hasta que los electrodos"));
    Serial.println(F("   queden apenas fuera, espera que la lectura se quede"));
    Serial.println(F("   quieta y escribe  v  + Enter."));
  } else if (G_lleno < 0) {
    Serial.println(F(">> PASO 2 de 2: llena el tanque, espera que la lectura"));
    Serial.println(F("   se quede quieta y escribe  l  + Enter."));
  } else if (G_mitad < 0) {
    Serial.println(F(">> LISTO. Prueba: llena el tanque a la MITAD y mira el %."));
    Serial.println(F("   Si no marca cerca de 50 %, escribe  m  + Enter"));
    Serial.println(F("   para guardar ese punto y corregir la escala."));
  } else {
    Serial.println(F(">> Calibracion completa con 3 puntos."));
  }
}

// Imprime la línea que hay que copiar en el programa.
void copiar(const __FlashStringHelper *nombre, float g) {
  Serial.print(F(">> Para no perderlo al apagar, copia en el programa:  const float "));
  Serial.print(nombre); Serial.print(F("_GUARDADO = ")); Serial.print(g, 2);
  Serial.println(F(";"));
}

void setup() {
  Serial.begin(115200);
  pinMode(PIN_R, OUTPUT); pinMode(PIN_B, OUTPUT);
  digitalWrite(PIN_R, LOW); digitalWrite(PIN_B, LOW);
  ayuda();
  siguientePaso();
}

void loop() {
  float r = medirR();
  float g = conductancia(r);

  while (Serial.available()) {
    char c = tolower(Serial.read());
    if (c == '\n' || c == '\r' || c == ' ') continue;   // ignora el Enter
    if (c == 'v')      { G_vacio = g; Serial.println(F(">> VACIO guardado")); copiar(F("G_VACIO"), g); }
    else if (c == 'l') { G_lleno = g; Serial.println(F(">> LLENO guardado")); copiar(F("G_LLENO"), g); }
    else if (c == 'm') { G_mitad = g; Serial.println(F(">> MITAD guardada")); copiar(F("G_MITAD"), g); }
    else if (c == 'b') { G_vacio = G_mitad = G_lleno = -1;
                         Serial.println(F(">> calibracion borrada")); }
    else if (c == 'h') { ayuda(); }
    else { Serial.print(F(">> letra no valida: ")); Serial.println(c); ayuda(); }
    if (G_vacio >= 0 && G_lleno >= 0 && G_lleno <= G_vacio)
      Serial.println(F(">> OJO: LLENO debe conducir mas que VACIO. Revisa y repite (b)."));
    siguientePaso();
  }

  // Mientras falte vacío o lleno, recuerda el paso cada 10 lecturas.
  if ((G_vacio < 0 || G_lleno < 0) && ++lecturas >= 10) {
    lecturas = 0;
    siguientePaso();
  }

  Serial.print(F("R = "));
  if (r < 0) Serial.print(F("sin contacto"));
  else { Serial.print(r / 1000.0, 2); Serial.print(F(" kohm")); }
  Serial.print(F("   G = ")); Serial.print(g, 2); Serial.print(F(" uS"));
  float p = porcentaje(g);
  Serial.print(F("   nivel = "));
  if (p < 0) Serial.println(F("(sin calibrar: sigue los PASOS de arriba)"));
  else { Serial.print(p, 0); Serial.println(F(" %")); }
  delay(1000);
}
