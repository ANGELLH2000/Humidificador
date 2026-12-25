import "dotenv/config";
import express from "express";
import cors from "cors";
import { conectarDB } from "./config/db.js";
import authRoutes from "./routes/auth.js";
import ambientesRoutes from "./routes/ambientes.js";
import centralesRoutes from "./routes/centrales.js";
import dispositivosRoutes from "./routes/dispositivos.js";
import lecturasRoutes from "./routes/lecturas.js";
import avisosRoutes from "./routes/avisos.js";
import fichasRoutes from "./routes/fichas.js";


if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 64) {
  console.error("Falta JWT_SECRET en el archivo .env o tiene menos de 64 caracteres");
  process.exit(1);
}
const app = express();
app.set("trust proxy", 1);
app.use(cors());
app.use(express.json());
app.use("/api/auth", authRoutes);
app.use("/api/ambientes", ambientesRoutes);
app.use("/api/centrales", centralesRoutes);
app.use("/api/dispositivos", dispositivosRoutes);
app.use("/api/lecturas", lecturasRoutes);
app.use("/api/avisos", avisosRoutes);
app.use("/api/fichas", fichasRoutes);

app.get("/api/salud", (req, res) => {
  res.json({ ok: true, mensaje: "Servidor de Moray funcionando" });
});

const PUERTO = process.env.PORT || 3000;
await conectarDB();
app.listen(PUERTO, () => {
  console.log(`Servidor en http://localhost:${PUERTO}`);
});