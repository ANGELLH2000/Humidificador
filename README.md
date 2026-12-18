# Humidificador ultrasónico inteligente

Humidificador ultrasónico con un sistema inteligente para cuidar una planta, diseñado desde cero y entendiendo cada parte: desde el circuito que excita la pastilla piezoeléctrica hasta la carcasa.

## Estado actual

- **Pastilla:** piezoeléctrica de malla de 16 mm, con resonancia entre 108 y 110 kHz.
- **Driver (idea):** señal PWM generada con Arduino, un par de transistores NPN/PNP que maneja la compuerta de un MOSFET, y una etapa LC resonante que entrega la tensión a la pastilla.

## Pendientes

- [x] Generación del PWM a la frecuencia de resonancia
- [ ] Sensores para cuidar la planta
- [ ] Diseño de la carcasa

## Estructura del repositorio

| Carpeta | Contenido |
|---|---|
| `teoria/` | Apuntes y cálculos: resonancia LC, funcionamiento del piezo, drivers MOSFET |
| `circuito/` | Esquemáticos, simulaciones y PCB |
| `arduino/` | Código para generar el PWM y leer los sensores |
| `carcasa/` | Modelos 3D y planos de la carcasa |
| `revistas/` | Serie de revistas para entender y construir cada módulo desde cero, paso a paso (una por módulo) |

## Avances

Aquí se irá registrando cada avance con su fecha.

- **18 dic 2026:** el excitador del piezo funciona y produce niebla. Publicada la [revista 01, módulo de niebla](revistas/01-modulo-niebla/revista-01-excitador-piezo.pdf), y el programa [`arduino/excitador/excitador.ino`](arduino/excitador/excitador.ino).
