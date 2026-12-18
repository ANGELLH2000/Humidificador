# Arduino

Código para generar el PWM a la frecuencia de resonancia de la pastilla y, más adelante, para leer los sensores de la planta.

| Carpeta | Contenido |
|---|---|
| `excitador/` | `excitador.ino`: PWM de ~100-110 kHz en el pin D9 (Timer1, modo 14) para el excitador del piezo. Teclas por monitor serie: `e` encender, `a` apagar, `+`/`-` frecuencia, `D`/`d` duty, `l`/`h` prueba del driver en continua. Explicado en la [revista 01](../revistas/01-modulo-niebla/revista-01-excitador-piezo.pdf). |
