# Humidificador ultrasónico inteligente

Humidificador ultrasónico con un sistema inteligente para cuidar una planta, diseñado desde cero y entendiendo cada parte: desde el circuito que excita la pastilla piezoeléctrica hasta la carcasa.

## Estado actual

- **Pastilla:** piezoeléctrica de malla de 16 mm, con resonancia entre 108 y 110 kHz.
- **Driver (idea):** señal PWM generada con Arduino, un par de transistores NPN/PNP que maneja la compuerta de un MOSFET, y una etapa LC resonante que entrega la tensión a la pastilla.

## Pendientes

- [ ] Generación del PWM a la frecuencia de resonancia
- [ ] Sensores para cuidar la planta
- [ ] Diseño de la carcasa

## Estructura del repositorio

| Carpeta | Contenido |
|---|---|
| `teoria/` | Apuntes y cálculos: resonancia LC, funcionamiento del piezo, drivers MOSFET |
| `circuito/` | Esquemáticos, simulaciones y PCB |
| `arduino/` | Código para generar el PWM y leer los sensores |
| `carcasa/` | Modelos 3D y planos de la carcasa |

## Avances

Aquí se irá registrando cada avance con su fecha.
