# Ampliaciones (entrega 05)

Programas cortos para probar los tres sensores propuestos en la entrega 05: luz, radiación UV y pH del suelo. Cada uno se prueba solo, con un Arduino Uno o Nano y el monitor serie a 115200 baudios. No forman parte de la primera etapa de Moray.

| Carpeta | Programa | Sensor | Pines |
|---|---|---|---|
| `1_luz/` | `luz_bh1750` (con `i2c.h`) | BH1750, módulo GY-302 | SDA A4, SCL A5 |
| `2_uv/` | `uv_guva` | GUVA-S12SD | OUT a A2 |
| `3_ph/` | `ph_suelo` | Módulo PH-4502C y electrodo | Po a A3 |

Copia cada carpeta sin cambiarle el nombre: el IDE de Arduino pide que la carpeta se llame igual que el `.ino`, y `i2c.h` tiene que estar junto a `luz_bh1750.ino`.
