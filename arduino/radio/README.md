# Radio: nRF24L01+

Programas de la [revista 02](../../revistas/02-modulo-radio/revista-02-radio-nrf24.pdf). No usan librerías de radio: hablan con el chip registro por registro con `SPI.h`. Funcionan en Arduino Uno y Nano, con la versión normal o SMD del módulo.

| Carpeta | Programas | Para qué |
|---|---|---|
| `1_mensajes/` | `transmisor/`, `receptor/` | Lo que escribes en el monitor serie del transmisor llega al receptor, con acuse de recibo. En el receptor, `D5`, `D6` y `D7` cambian esos LEDs y `apagar` los apaga. |
| `2_medidor/` | `transmisor_potencia/`, `receptor_potencia/` | Mide la fuerza de la señal en escalones de 6 dB, enviando a −18, −12, −6 y 0 dBm. Funciona sin acuse de recibo. Los LEDs muestran el nivel. |
| `3_varios_transmisores/` | `transmisor_1/`, `transmisor_2/`, `receptor_varios/` | Dos transmisores (HUM01 y HUM02) y un receptor que los escucha a la vez. |

Cada programa va en una carpeta con su mismo nombre, junto con su copia de `nrf24.h` (todas son iguales). Abre el `.ino` en el IDE de Arduino y `nrf24.h` aparece como segunda pestaña. Los dos lados de un enlace deben usar el mismo `nrf24.h`.
