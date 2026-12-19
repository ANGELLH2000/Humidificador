# Humidificador ultrasónico inteligente

Humidificador ultrasónico con un sistema inteligente para cuidar una planta, diseñado desde cero y entendiendo cada parte: desde el circuito que excita la pastilla piezoeléctrica hasta la carcasa.

## Estado actual

- **Pastilla:** piezoeléctrica de malla de 16 mm, con resonancia entre 108 y 110 kHz.
- **Driver:** señal PWM generada con Arduino, un par de transistores NPN/PNP que maneja la compuerta de un MOSFET, y una etapa LC resonante que entrega la tensión a la pastilla. Funciona y produce niebla.
- **Comunicación:** enlace de radio de 2.4 GHz con el módulo nRF24L01+ (canal 76, 250 kbps, 0 dBm), con un driver propio sobre SPI, sin librerías de radio. Probado entre dos Arduinos de un piso a otro, sin paquetes perdidos.

## Pendientes

- [x] Generación del PWM a la frecuencia de resonancia
- [x] Comunicación por radio entre dos Arduinos (nRF24L01+)
- [ ] Sensores para cuidar la planta
- [ ] Diseño de la carcasa

## Estructura del repositorio

| Carpeta | Contenido |
|---|---|
| `teoria/` | Apuntes y cálculos: resonancia LC, funcionamiento del piezo, drivers MOSFET |
| `circuito/` | Esquemáticos, simulaciones y PCB |
| `arduino/` | Código para generar el PWM, comunicar los módulos por radio y leer los sensores |
| `carcasa/` | Modelos 3D y planos de la carcasa |
| `revistas/` | Serie de revistas para entender y construir cada módulo desde cero, paso a paso (una por módulo) |

## Avances

Aquí se irá registrando cada avance con su fecha.

- **18 dic 2026:** el excitador del piezo funciona y produce niebla. Publicada la [revista 01, módulo de niebla](revistas/01-modulo-niebla/revista-01-excitador-piezo.pdf), y el programa [`arduino/excitador/excitador.ino`](arduino/excitador/excitador.ino).
- **19 dic 2026:** dos Arduinos se comunican por radio con el nRF24L01+. Publicada la [revista 02, módulo de radio](revistas/02-modulo-radio/revista-02-radio-nrf24.pdf), y los programas en [`arduino/radio/`](arduino/radio/): mensajes con LEDs, medidor de señal y varios transmisores con un receptor.
