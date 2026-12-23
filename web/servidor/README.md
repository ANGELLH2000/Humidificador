# Servidor de Moray

El servidor de Moray es el programa en Node.js que conecta las centrales y la página web con la base de datos en MongoDB Atlas.

Aquí está el código, en tres pasos. Cada paso es un servidor completo que funciona solo y suma lo del anterior. La explicación de cada archivo, cómo preparar MongoDB Atlas y las pruebas están en la revista **El servidor de Moray**.

| Carpeta | Qué hace | Capítulo de la revista |
|---|---|---|
| [`1_conexion/`](1_conexion/) | Se conecta a MongoDB Atlas | 3. Seguridad y conexión |
| [`2_express/`](2_express/) | Suma Express y la ruta `/api/salud` | 4. El servidor con Express |
| [`3_login/`](3_login/) | Suma registro, ingreso y una ruta protegida con pase de sesión | 5. Cuentas de usuario |

## Para arrancar un paso

Necesitas Node.js 22.24.0 o más nuevo y tu cadena de conexión de MongoDB Atlas.

```shell
git clone https://github.com/ANGELLH2000/Moray.git
cd Moray/web/servidor/1_conexion
cp .env.example .env
npm install
npm run dev
```

Antes de `npm run dev`, abre `.env` y cambia los valores de ejemplo por los tuyos. Para salir del servidor, pulsa Ctrl+C.

El `.env` tiene tus contraseñas y nunca se sube a GitHub: el `.gitignore` del repositorio lo deja fuera, junto con `node_modules`.
