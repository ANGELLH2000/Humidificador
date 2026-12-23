import { requiereSesion } from "../middleware/auth.js";
import { Router } from "express";
import { registrar, ingresar } from "../controllers/authController.js";

const router = Router();
router.post("/registro", registrar);
router.post("/ingreso", ingresar);
router.get("/yo", requiereSesion, (req, res) => {
  res.json({ ok: true, usuario: req.usuario });
});

export default router;
