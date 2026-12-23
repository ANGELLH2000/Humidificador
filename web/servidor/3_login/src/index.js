import "dotenv/config";
import express from "express";
import cors from "cors";
import { conectarDB } from "./config/db.js";
import authRoutes from "./routes/auth.js";

if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 64) {
  console.error("Falta JWT_SECRET en el archivo .env o tiene menos de 64 caracteres");
  process.exit(1);
}

const app = express();
const PUERTO = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use("/api/auth", authRoutes);

app.get("/api/salud", (req, res) => {
  res.json({ ok: true, mensaje: "Servidor de Moray funcionando" });
});

try {
  await conectarDB();
} catch (error) {
  console.error("No se pudo conectar a MongoDB:", error.message);
  process.exit(1);
}

app.listen(PUERTO, () => {
  console.log(`Servidor en http://localhost:${PUERTO}`);
});
