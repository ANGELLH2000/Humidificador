# Arduino

Código para generar el PWM a la frecuencia de resonancia de la pastilla, para comunicar los módulos por radio y, más adelante, para leer los sensores de la planta.

| Carpeta | Contenido |
|---|---|
| `excitador/` | `excitador.ino`: PWM de ~100-110 kHz en el pin D9 (Timer1, modo 14) para el excitador del piezo. Teclas por monitor serie: `e` encender, `a` apagar, `+`/`-` frecuencia, `D`/`d` duty, `l`/`h` prueba del driver en continua. Explicado en la [revista 01](../revistas/01-modulo-niebla/revista-01-excitador-piezo.pdf). |
| `radio/` | Comunicación por radio con el nRF24L01+ (2.4 GHz, canal 76, 250 kbps). Siete programas en tres carpetas: `1_mensajes/` (transmisor y receptor con acuse de recibo y LEDs en D5-D7), `2_medidor/` (fuerza de la señal en dBm, sin acuse) y `3_varios_transmisores/` (dos transmisores y un receptor). Cada programa va en su carpeta con su copia de `nrf24.h`. Explicado en la [revista 02](../revistas/02-modulo-radio/revista-02-radio-nrf24.pdf). |
