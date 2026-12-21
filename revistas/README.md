# Revistas de Moray

Serie de revistas para entender y construir el proyecto completo desde cero, paso a paso.
Moray es una red de módulos: cada módulo se construye por separado y tiene su propia revista, con su teoría, sus cálculos, su armado y su programa. Al final, los módulos se integran con un cerebro central.

Estas revistas son material de estudio y de construcción; no reemplazan la documentación principal del repositorio.

## Entregas

| N.º | Módulo | Revista | Contenido |
|---|---|---|---|
| 01 | Presentación de Moray | En preparación | La historia del nombre, la idea de la red de módulos con un cerebro central y lo que va a cuidar |
| 02 | Niebla (excitador del piezo) | [revista-02-excitador-piezo.pdf](02-modulo-niebla/revista-02-excitador-piezo.pdf) | Excitador de 108 kHz para una pastilla nebulizadora ultrasónica: resonancia, driver con transistores y MOSFET IRF540N, bobina de 1 mH, programa con Arduino y lista de compras |
| 03 | Radio (comunicación) | [revista-03-radio-nrf24.pdf](03-modulo-radio/revista-03-radio-nrf24.pdf) | Dos Arduinos que hablan por radio con el nRF24L01+: banda de 2.4 GHz, bus SPI, registros, paquete Enhanced ShockBurst con CRC y acuse de recibo, temperatura y humedad simuladas con LEDs, medidor de señal, varios transmisores con un receptor, respuestas del receptor dentro del acuse y lista de compras |
| 04 | Sensores (aire, suelo y agua) | [revista-04-sensores.pdf](04-modulo-sensores/revista-04-sensores.pdf) | Tres sensores para cuidar una planta: SHT31 por I2C hecho a mano con CRC y punto de rocío, sensor capacitivo de suelo v1.2 con calibración y protección con resina, y nivel de agua con dos electrodos sin corrosión, en dos alternativas (con Arduino o con un circuito CD40106B y LM393 con salida digital y analógica), cuánta agua hay en el depósito con calibración guiada por el monitor serie, materiales y lista de compras |
| 05 | Ampliaciones (luz, UV y pH) | [revista-05-ampliaciones.pdf](05-ampliaciones/revista-05-ampliaciones.pdf) | Tres sensores que se pueden sumar más adelante: luz con el BH1750, radiación UV con el GUVA-S12SD y pH del suelo con el módulo PH-4502C, con un programa de prueba para cada uno |

Las próximas entregas se agregarán aquí, cada una en su carpeta `NN-modulo-nombre/`.

El código que usa la entrega 02 está en [`arduino/excitador/`](../arduino/excitador/excitador.ino), el de la entrega 03 en [`arduino/radio/`](../arduino/radio/), el de la entrega 04 en [`arduino/sensores/`](../arduino/sensores/) y el de la entrega 05 en [`arduino/ampliaciones/`](../arduino/ampliaciones/).
