import "dotenv/config";
import express from "express";
import cors from "cors";
import { conectarDB } from "./config/db.js";
import authRoutes from "./routes/auth.js";

const app = express();
const PUERTO = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use("/api/auth", authRoutes);

app.get("/api/salud", (req, res) => {
  res.json({ ok: true, mensaje: "Servidor de Moray funcionando" });
});

await conectarDB();
app.listen(PUERTO, () => {
  console.log(`Servidor en http://localhost:${PUERTO}`);
});
