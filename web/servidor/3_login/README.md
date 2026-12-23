# Paso 3: registro, ingreso y rutas protegidas

El paso 2 más las cuentas de usuario: contraseñas con bcrypt y pase de sesión JWT. Explicado en el capítulo 5 de la revista **El servidor de Moray**, con las pruebas de registro, ingreso y la ruta protegida `/api/auth/yo`.

```shell
cp .env.example .env
npm install
npm run dev
```

En `.env`, además de la cadena de Atlas, va `JWT_SECRET`. Genérala con:

```shell
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```
