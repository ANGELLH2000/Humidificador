# Sensores (entrega 04)

Programas de la [entrega 04 de Moray](../../revistas/04-modulo-sensores/revista-04-sensores.pdf): humedad y temperatura del aire, humedad del suelo y nivel de agua. No usan librerías de sensores: el SHT31 se lee con un I2C hecho a mano en `sht31.h`. Funcionan en Arduino Uno y Nano, con el monitor serie a 115200 baudios.

| Carpeta | Programas | Sensor | Pines |
|---|---|---|---|
| `1_sht31/` | `sht31_lectura` (con `sht31.h`) | SHT31: temperatura, humedad relativa y punto de rocío. Teclas `c` (calentador) y `e` (estado). | SDA A4, SCL A5 |
| `2_suelo/` | `suelo` | Sensor capacitivo de humedad de suelo v1.2, con calibración de dos puntos: teclas `s` (seco) y `m` (mojado). | AOUT A0 |
| `3_nivel/` | `nivel_agua` y `nivel_tanque` (alternativa A), `nivel_circuito` (alternativa B) | Nivel de agua con dos electrodos. A: el Arduino mide la resistencia del agua con pulsos que cambian de sentido; `nivel_agua` dice si hay agua y `nivel_tanque` da el nivel en % (con electrodos verticales). B: lee las dos salidas del circuito con CD40106B y LM393: la digital en D5 (LOW = hay agua, HIGH = falta agua, con `INPUT_PULLUP`) y la analógica en A2, que pasa a % de nivel. `nivel_tanque` y `nivel_circuito` guían la calibración por el monitor serie (teclas `v`, `m`, `l`, `b` y `h`). | A: R_REF de D6 al nodo, nodo y electrodo A a A1, electrodo B a D7. B: J2 a 5V, GND, D5 y A2 |
| `4_tres_sensores/` | `tres_sensores` (con `sht31.h`) | Los tres sensores juntos, una línea cada 2 s (nivel de agua con la alternativa A). | Los de arriba |

Copia cada carpeta sin cambiarle el nombre: el IDE de Arduino pide que la carpeta se llame igual que el `.ino`, y `sht31.h` tiene que estar junto al programa que lo usa.
