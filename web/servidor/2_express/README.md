# Paso 2: servidor web con Express

El paso 1 más Express: el servidor responde en el puerto 3000. Explicado en el capítulo 4 de la revista **El servidor de Moray**.

```shell
cp .env.example .env
npm install
npm run dev
```

Abre `http://localhost:3000/api/salud`. Debe responder `{"ok":true,"mensaje":"Servidor de Moray funcionando"}`.
