<picture>
  <source media="(prefers-color-scheme: dark)" srcset="marca/cabecera-oscura.png">
  <img alt="Moray. Cada planta, su clima. Red de módulos que cuidan tus plantas." src="marca/cabecera-clara.png" width="100%">
</picture>

Red de módulos con Arduino que cuidan plantas, con un cerebro central que decide cómo proceder. Cada módulo se diseña desde cero y entendiendo cada parte, desde el circuito hasta la carcasa.

El nombre viene de Moray, en Cusco: andenes incas en círculo donde cada nivel tiene su propio clima. En este proyecto, cada módulo es un andén y el cerebro central coordina a todos.

## Estado actual

- **Módulo de niebla (humidificador ultrasónico):** pastilla piezoeléctrica de malla de 16 mm, con resonancia entre 108 y 110 kHz. Señal PWM generada con Arduino, un par de transistores NPN/PNP que maneja la compuerta de un MOSFET, y una etapa LC resonante que entrega la tensión a la pastilla. Funciona y produce niebla.
- **Módulo de radio:** enlace de 2.4 GHz con el módulo nRF24L01+ (canal 76, 250 kbps, 0 dBm), con un driver propio sobre SPI, sin librerías de radio. Probado entre dos Arduinos de un piso a otro, sin paquetes perdidos.
- **Sensores de la planta:** SHT31 para el aire (I2C hecho a mano), sensor capacitivo para la humedad del suelo, con su electrónica protegida con resina, y nivel de agua con dos electrodos, en dos alternativas: medido por el Arduino o con un circuito propio (CD40106B y LM393) que entrega una señal digital.

## Pendientes

- [x] Generación del PWM a la frecuencia de resonancia
- [x] Comunicación por radio entre dos Arduinos (nRF24L01+)
- [x] Sensores para cuidar la planta (aire, suelo y nivel de agua)
- [ ] Ampliaciones: luz, radiación UV y pH del suelo
- [ ] Diseño de la carcasa

## Estructura del repositorio

| Carpeta | Contenido |
|---|---|
| `teoria/` | Apuntes y cálculos: resonancia LC, funcionamiento del piezo, drivers MOSFET |
| `circuito/` | Esquemáticos, simulaciones y PCB |
| `arduino/` | Código para generar el PWM, comunicar los módulos por radio y leer los sensores |
| `carcasa/` | Modelos 3D y planos de la carcasa |
| `web/` | Servidor en Node.js que conecta las centrales y la página con la base de datos en MongoDB Atlas |
| `marca/` | Logo de Moray y cabecera de este README, en versión clara y oscura |
| `revistas/` | Serie de revistas para entender y construir cada módulo desde cero, paso a paso (una por módulo) |

## Avances

Aquí se irá registrando cada avance con su fecha.

- **18 dic 2026:** el excitador del piezo funciona y produce niebla. Publicada la revista del módulo de niebla y el programa [`arduino/excitador/excitador.ino`](arduino/excitador/excitador.ino).
- **19 dic 2026:** dos Arduinos se comunican por radio con el nRF24L01+. Publicada la revista del módulo de radio y los programas en [`arduino/radio/`](arduino/radio/).
- **20 dic 2026:** el proyecto pasa a llamarse Moray. Las revistas se renumeran: la [entrega 02, módulo de niebla](revistas/02-modulo-niebla/revista-02-excitador-piezo.pdf) y la [entrega 03, módulo de radio](revistas/03-modulo-radio/revista-03-radio-nrf24.pdf), que ahora manda temperatura y humedad simuladas y suma el ejemplo en que el receptor responde.
- **21 dic 2026:** publicada la [entrega 04, sensores](revistas/04-modulo-sensores/revista-04-sensores.pdf), con sus programas en [`arduino/sensores/`](arduino/sensores/), y la [entrega 05, ampliaciones](revistas/05-ampliaciones/revista-05-ampliaciones.pdf) (luz, radiación UV y pH del suelo), con sus programas de prueba en [`arduino/ampliaciones/`](arduino/ampliaciones/).
- **21 dic 2026:** la entrega 04 suma la medición de cuánta agua hay en el depósito: el programa [`nivel_tanque`](arduino/sensores/3_nivel/nivel_tanque/) con la alternativa A, y una salida analógica en el circuito de la alternativa B. Los dos guían la calibración por el monitor serie.
- **22 dic 2026:** Moray tiene logo e identidad propia: un sello con cuatro andenes y tres brotes, y la frase "Cada planta, su clima". Se estrenan en la cabecera de este README y en las portadas de las cuatro revistas.
- **23 dic 2026:** primer servidor web de Moray, en [`web/servidor/`](web/servidor/): conexión a MongoDB Atlas, servidor con Express y cuentas de usuario con registro, ingreso y pase de sesión, en tres pasos que se pueden probar por separado.
