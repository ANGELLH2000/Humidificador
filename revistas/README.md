# Revistas del proyecto

Serie de revistas para entender y construir el proyecto completo desde cero, paso a paso.
El humidificador es uno de los módulos de un proyecto más grande: cada módulo se construye por separado y tiene su propia revista, con su teoría, sus cálculos, su armado y su programa. Al final, los módulos se integran.

Estas revistas son material de estudio y de construcción; no reemplazan la documentación principal del repositorio.

## Entregas

| N.º | Módulo | Revista | Contenido |
|---|---|---|---|
| 01 | Niebla (excitador del piezo) | [revista-01-excitador-piezo.pdf](01-modulo-niebla/revista-01-excitador-piezo.pdf) | Excitador de 108 kHz para una pastilla nebulizadora ultrasónica: resonancia, driver con transistores y MOSFET IRF540N, bobina de 1 mH, programa con Arduino y lista de compras |
| 02 | Radio (comunicación) | [revista-02-radio-nrf24.pdf](02-modulo-radio/revista-02-radio-nrf24.pdf) | Dos Arduinos que hablan por radio con el nRF24L01+: banda de 2.4 GHz, bus SPI, registros, paquete Enhanced ShockBurst con CRC y acuse de recibo, mensajes con LEDs, medidor de señal, varios transmisores con un receptor y lista de compras |

Las próximas entregas se agregarán aquí, cada una en su carpeta `NN-modulo-nombre/`.

El código que usa la revista 01 está en [`arduino/excitador/`](../arduino/excitador/excitador.ino), y el de la revista 02 en [`arduino/radio/`](../arduino/radio/).
