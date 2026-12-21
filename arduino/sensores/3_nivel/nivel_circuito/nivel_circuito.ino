// nivel_circuito.ino - Moray, entrega 04, capítulo 9 (alternativa B).
// Lee las dos salidas del circuito de nivel de agua sin microcontrolador:
//   SALIDA (J2-3), digital, en D5: LOW = hay agua, HIGH = falta agua
//     (también HIGH si se suelta un cable de J2). Es de colector abierto:
//     quien la sube es el pull-up interno de D5 (INPUT_PULLUP).
//   NIVEL (J2-4), analógica, en A2: un voltaje que sube con el agua.
//     Con tres puntos de calibración el programa lo pasa a % (sección 9.17).
// Conexión (Uno o Nano): J2 +5V -> 5V, J2 GND -> GND, J2 SALIDA -> D5,
// J2 NIVEL -> A2. Monitor serie a 115200 baudios. Al abrirlo aparecen la
// ayuda y el paso que falta, que se repite cada 10 lecturas. Teclas:
//   v = guardar VACÍO, m = guardar MITAD, l = guardar LLENO,
//   b = borrar la calibración, h = ver la ayuda.

const uint8_t PIN_NIVEL = 5;       // salida digital del circuito
const uint8_t PIN_ANALOG = A2;     // salida analógica del circuito
const float VREF = 5.0;            // referencia del ADC: el 5 V del Uno

// Calibración guardada, en voltios (-1 = falta). Al guardar un punto, el
// programa imprime la línea para copiar aquí y no perderla al apagar.
const float V_VACIO_GUARDADO = -1;
const float V_MITAD_GUARDADO = -1;
const float V_LLENO_GUARDADO = -1;

float V_vacio = V_VACIO_GUARDADO, V_mitad = V_MITAD_GUARDADO, V_lleno = V_LLENO_GUARDADO;
bool anterior = false;
int lecturas = 0;                  // para repetir el paso pendiente
unsigned long ultima = 0;

// Promedia 32 lecturas de A2 y devuelve voltios.
float voltaje() {
  long suma = 0;
  for (int k = 0; k < 32; k++) suma += analogRead(PIN_ANALOG);
  return VREF * (suma / 32.0) / 1024.0;
}

// Pasa el voltaje a % con el modelo V = V0 + A*y, y = b*h / (1 + b*h),
// cuyos tres parámetros salen de los tres puntos (sección 9.17).
float nivel(float v) {
  if (V_vacio < 0 || V_mitad < 0 || V_lleno < 0) return -1;
  float p = V_mitad - V_vacio, q = V_lleno - V_vacio, u = v - V_vacio;
  if (q <= 0 || p <= 0) return -1;
  float h;
  if (2 * p - q <= 0.02 * q) {        // casi recta: basta la proporción
    h = u / q;
  } else {
    float A = p * q / (2 * p - q);
    if (u >= A) return 100.0;
    h = (u / (A - u)) * (A - q) / q;
  }
  return constrain(100.0 * h, 0, 100);
}

void ayuda() {
  Serial.println();
  Serial.println(F("=============================================="));
  Serial.println(F(" Moray - nivel de agua con circuito propio (B)"));
  Serial.println(F("=============================================="));
  Serial.println(F(" La salida digital (D5) funciona sin calibrar."));
  Serial.println(F(" Para el % de nivel (A2), escribe UNA letra arriba"));
  Serial.println(F(" y pulsa Enter (o Enviar):"));
  Serial.println(F("   v  -> guardar VACIO (electrodos apenas fuera del agua)"));
  Serial.println(F("   m  -> guardar MITAD (tanque a la mitad)"));
  Serial.println(F("   l  -> guardar LLENO (tanque lleno)"));
  Serial.println(F("   b  -> borrar la calibracion y empezar de nuevo"));
  Serial.println(F("   h  -> ver esta ayuda otra vez"));
  Serial.println(F("=============================================="));
  Serial.println();
}

// Dice qué paso falta, para que no haga falta leer el código.
void siguientePaso() {
  if (V_vacio < 0) {
    Serial.println(F(">> PASO 1 de 3: baja el agua hasta que los electrodos"));
    Serial.println(F("   queden apenas fuera, espera que la lectura se quede"));
    Serial.println(F("   quieta y escribe  v  + Enter."));
  } else if (V_mitad < 0) {
    Serial.println(F(">> PASO 2 de 3: llena el tanque hasta la MITAD, espera"));
    Serial.println(F("   que la lectura se quede quieta y escribe  m  + Enter."));
  } else if (V_lleno < 0) {
    Serial.println(F(">> PASO 3 de 3: llena el tanque, espera que la lectura"));
    Serial.println(F("   se quede quieta y escribe  l  + Enter."));
  } else {
    Serial.println(F(">> LISTO. Prueba con un cuarto y tres cuartos:"));
    Serial.println(F("   debe marcar cerca de 25 % y 75 %."));
  }
}

// Imprime la línea que hay que copiar en el programa.
void copiar(const __FlashStringHelper *nombre, float v) {
  Serial.print(F(">> Para no perderlo al apagar, copia en el programa:  const float "));
  Serial.print(nombre); Serial.print(F("_GUARDADO = ")); Serial.print(v, 3);
  Serial.println(F(";"));
}

void setup() {
  Serial.begin(115200);
  pinMode(PIN_NIVEL, INPUT_PULLUP);    // el pull-up de la salida está en el Arduino
  anterior = (digitalRead(PIN_NIVEL) == LOW);
  ayuda();
  siguientePaso();
}

void loop() {
  while (Serial.available()) {
    char c = tolower(Serial.read());
    if (c == '\n' || c == '\r' || c == ' ') continue;   // ignora el Enter
    float v = voltaje();
    if (c == 'v')      { V_vacio = v; Serial.println(F(">> VACIO guardado")); copiar(F("V_VACIO"), v); }
    else if (c == 'm') { V_mitad = v; Serial.println(F(">> MITAD guardada")); copiar(F("V_MITAD"), v); }
    else if (c == 'l') { V_lleno = v; Serial.println(F(">> LLENO guardado")); copiar(F("V_LLENO"), v); }
    else if (c == 'b') { V_vacio = V_mitad = V_lleno = -1;
                         Serial.println(F(">> calibracion borrada")); }
    else if (c == 'h') { ayuda(); }
    else { Serial.print(F(">> letra no valida: ")); Serial.println(c); ayuda(); }
    if (V_vacio >= 0 && V_lleno >= 0 && V_lleno <= V_vacio)
      Serial.println(F(">> OJO: LLENO debe dar mas voltaje que VACIO. Revisa y repite (b)."));
    siguientePaso();
  }

  bool hay_agua = (digitalRead(PIN_NIVEL) == LOW);
  if (hay_agua != anterior) {          // avisa apenas cambia la salida digital
    anterior = hay_agua;
    Serial.println(hay_agua ? F("cambio: hay agua") : F("cambio: FALTA AGUA"));
  }
  if (millis() - ultima < 2000) return;  // cada 2 s muestra las dos salidas
  ultima = millis();

  // Mientras falte algún punto, recuerda el paso cada 10 lecturas.
  if ((V_vacio < 0 || V_mitad < 0 || V_lleno < 0) && ++lecturas >= 10) {
    lecturas = 0;
    siguientePaso();
  }
  float v = voltaje();
  float p = nivel(v);
  Serial.print(hay_agua ? F("hay agua") : F("FALTA AGUA"));
  Serial.print(F("   NIVEL = ")); Serial.print(v, 3); Serial.print(F(" V   nivel = "));
  if (p < 0) Serial.println(F("(sin calibrar: sigue los PASOS de arriba)"));
  else { Serial.print(p, 0); Serial.println(F(" %")); }
}
