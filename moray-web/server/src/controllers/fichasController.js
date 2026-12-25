import { obtenerDB } from '../config/db.js'
import { MAX_FICHAS, fichasDe, publicarFicha, validarFicha } from '../fichas.js'

export async function listarFichas(req, res) {
  res.json({ ok: true, fichas: await fichasDe(obtenerDB(), req.usuario.id) })
}

export async function crearFicha(req, res) {
  const { error, ficha } = validarFicha(req.body)
  if (error) {
    return res.status(400).json({ ok: false, mensaje: error })
  }
  const coleccion = obtenerDB().collection('fichas')
  const existente = await coleccion.findOne({ usuarioId: req.usuario.id, clave: ficha.clave })
  if (!existente && (await coleccion.countDocuments({ usuarioId: req.usuario.id })) >= MAX_FICHAS) {
    return res.status(409).json({ ok: false, mensaje: `Ya tienes ${MAX_FICHAS} fichas propias.` })
  }
  await coleccion.updateOne(
    { usuarioId: req.usuario.id, clave: ficha.clave },
    { $set: { ...ficha, usuarioId: req.usuario.id, actualizadoEn: new Date() } },
    { upsert: true },
  )
  res.status(201).json({ ok: true, ficha: publicarFicha(ficha) })
}
