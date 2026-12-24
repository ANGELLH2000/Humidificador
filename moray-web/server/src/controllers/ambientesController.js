import { obtenerDB } from '../config/db.js'

function ambienteParaRespuesta(ambiente) {
  return {
    id: ambiente._id.toString(),
    nombre: ambiente.nombre,
    centrales: [],
  }
}

export async function listarAmbientes(req, res) {
  const documentos = await obtenerDB()
    .collection('ambientes')
    .find({ usuarioId: req.usuario.id })
    .sort({ creadoEn: 1, _id: 1 })
    .toArray()

  res.json({ ok: true, ambientes: documentos.map(ambienteParaRespuesta) })
}

export async function crearAmbiente(req, res) {
  const valor = req.body?.nombre
  if (typeof valor !== 'string') {
    return res.status(400).json({ ok: false, mensaje: 'Escribe un nombre de ambiente válido.' })
  }

  const nombre = valor.trim()
  const longitud = Array.from(nombre).length
  if (longitud < 1 || longitud > 24) {
    return res.status(400).json({ ok: false, mensaje: 'El nombre debe tener entre 1 y 24 caracteres.' })
  }

  const ambientes = obtenerDB().collection('ambientes')
  const nombreEscapado = nombre.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const repetido = await ambientes.findOne({
    usuarioId: req.usuario.id,
    nombre: { $regex: `^${nombreEscapado}$`, $options: 'i' },
  })
  if (repetido) {
    return res.status(409).json({ ok: false, mensaje: 'Ya tienes un ambiente con ese nombre.' })
  }

  const nuevo = {
    usuarioId: req.usuario.id,
    nombre,
    creadoEn: new Date(),
  }
  const resultado = await ambientes.insertOne(nuevo)
  res.status(201).json({
    ok: true,
    ambiente: {
      id: resultado.insertedId.toString(),
      nombre,
      centrales: [],
    },
  })
}
