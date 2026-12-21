# Arduino

Código para generar el PWM a la frecuencia de resonancia de la pastilla, para comunicar los módulos por radio y para leer los sensores de la planta.

| Carpeta | Contenido |
|---|---|
| `excitador/` | `excitador.ino`: PWM de ~100-110 kHz en el pin D9 (Timer1, modo 14) para el excitador del piezo. Teclas por monitor serie: `e` encender, `a` apagar, `+`/`-` frecuencia, `D`/`d` duty, `l`/`h` prueba del driver en continua. Explicado en la [entrega 02](../revistas/02-modulo-niebla/revista-02-excitador-piezo.pdf). |
| `radio/` | Comunicación por radio con el nRF24L01+ (2.4 GHz, canal 76, 250 kbps). Diez programas en cuatro carpetas: `1_mensajes/` (temperatura y humedad simuladas, con acuse de recibo y LEDs en D5-D7), `2_medidor/` (fuerza de la señal en dBm, sin acuse), `3_varios_transmisores/` (dos transmisores y un receptor) y `4_respuestas/` (el receptor manda órdenes dentro del acuse). Cada programa va en su carpeta con su copia de `nrf24.h`. Explicado en la [entrega 03](../revistas/03-modulo-radio/revista-03-radio-nrf24.pdf). |
| `sensores/` | Los sensores de la planta: `1_sht31/` (temperatura y humedad del aire con el SHT31, I2C hecho a mano), `2_suelo/` (sensor capacitivo de humedad de suelo con calibración), `3_nivel/` (nivel de agua: `nivel_agua` y `nivel_tanque` con el Arduino, y `nivel_circuito` para el circuito con CD40106B y LM393, con salida digital y analógica) y `4_tres_sensores/` (los tres juntos). Explicado en la [entrega 04](../revistas/04-modulo-sensores/revista-04-sensores.pdf). |
| `ampliaciones/` | Programas de prueba de los sensores que se pueden sumar después: `1_luz/` (BH1750), `2_uv/` (GUVA-S12SD) y `3_ph/` (PH-4502C). Explicado en la [entrega 05](../revistas/05-ampliaciones/revista-05-ampliaciones.pdf). |
