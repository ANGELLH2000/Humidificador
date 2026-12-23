# Paso 1: conexión a MongoDB Atlas

Abre la conexión con la base de datos y confirma que responde. Explicado en el capítulo 3 de la revista **El servidor de Moray**.

```shell
cp .env.example .env
npm install
npm run dev
```

En `.env`, `MONGODB_URI` lleva tu cadena de conexión de Atlas. Si todo está bien, la terminal muestra `Conectado a MongoDB Atlas`.
