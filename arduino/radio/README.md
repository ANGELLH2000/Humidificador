# Radio: nRF24L01+

Programas de la [entrega 03 de Moray](../../revistas/03-modulo-radio/revista-03-radio-nrf24.pdf). No usan librerías de radio: hablan con el chip registro por registro con `SPI.h`. Funcionan en Arduino Uno y Nano, con la versión normal o SMD del módulo.

| Carpeta | Programas | Para qué |
|---|---|---|
| `1_mensajes/` | `transmisor/`, `receptor/` | El transmisor manda temperatura y humedad simuladas (sin sensor) y lo que escribes en su monitor serie, con acuse de recibo. En el receptor, `D5`, `D6` y `D7` cambian esos LEDs y `apagar` los apaga. |
| `2_medidor/` | `transmisor_potencia/`, `receptor_potencia/` | Mide la fuerza de la señal en escalones de 6 dB, enviando a −18, −12, −6 y 0 dBm. Funciona sin acuse de recibo. Los LEDs muestran el nivel. |
| `3_varios_transmisores/` | `transmisor_1/`, `transmisor_2/`, `receptor_varios/` | Dos transmisores (HUM01 y HUM02) y un receptor que los escucha a la vez. |
| `4_respuestas/` | `transmisor_r1/`, `transmisor_r2/`, `receptor_central/` | El receptor manda órdenes a los transmisores dentro del acuse: `T1 D5` cambia el LED D5 del transmisor 1, y el transmisor confirma. |

Cada programa va en una carpeta con su mismo nombre, junto con su copia de `nrf24.h` (todas son iguales). Abre el `.ino` en el IDE de Arduino y `nrf24.h` aparece como segunda pestaña.

Todas las placas de un enlace deben llevar programas de esta misma versión: la dirección y el paquete de datos cambiaron entre versiones de la revista.

Los programas de las carpetas 1, 3 y 4 en esta versión solo se probaron en un simulador; el enlace base a 250 kbps y el medidor de señal se probaron en placas reales.
