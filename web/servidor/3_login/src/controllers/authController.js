import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { obtenerDB } from "../config/db.js";

function crearToken(id, correo) {
  return jwt.sign({ id: id.toString(), correo }, process.env.JWT_SECRET, {
    expiresIn: "7d",
  });
}

export async function registrar(req, res) {
  const { nombre, correo, contrasena } = req.body;
  if (!nombre || !correo || !contrasena) {
    return res.status(400).json({ ok: false, mensaje: "Faltan datos" });
  }
  if (contrasena.length < 8) {
    return res.status(400).json({ ok: false, mensaje: "La contraseña necesita al menos 8 caracteres" });
  }
  const usuarios = obtenerDB().collection("usuarios");
  const correoLimpio = correo.trim().toLowerCase();
  if (await usuarios.findOne({ correo: correoLimpio })) {
    return res.status(409).json({ ok: false, mensaje: "Ese correo ya está registrado" });
  }
  const hash = await bcrypt.hash(contrasena, 10);
  const nuevo = await usuarios.insertOne({
    nombre,
    correo: correoLimpio,
    contrasena: hash,
    creadoEn: new Date(),
  });
  const token = crearToken(nuevo.insertedId, correoLimpio);
  res.status(201).json({ ok: true, token, usuario: { nombre, correo: correoLimpio } });
}

export async function ingresar(req, res) {
  const { correo, contrasena } = req.body;
  if (!correo || !contrasena) {
    return res.status(400).json({ ok: false, mensaje: "Faltan datos" });
  }
  const usuarios = obtenerDB().collection("usuarios");
  const usuario = await usuarios.findOne({ correo: correo.trim().toLowerCase() });
  if (!usuario || !(await bcrypt.compare(contrasena, usuario.contrasena))) {
    return res.status(401).json({ ok: false, mensaje: "Correo o contraseña incorrectos" });
  }
  const token = crearToken(usuario._id, usuario.correo);
  res.json({ ok: true, token, usuario: { nombre: usuario.nombre, correo: usuario.correo } });
}
