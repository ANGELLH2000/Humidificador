import { obtenerDB } from '../config/db.js'

function minutosDesde(fecha) {
  if (!fecha) return null
  return Math.max(0, Math.floor((Date.now() - new Date(fecha).getTime()) / 60000))
}

async function centralesParaAmbiente(ambiente, db, usuarioId) {
  const centrales = await db.collection('centrales')
    .find({ usuarioId, ambienteId: ambiente._id.toString() })
    .sort({ creadoEn: 1, _id: 1 })
    .toArray()

  return Promise.all(centrales.map(async (central) => {
    const macetas = Array.isArray(central.macetas) ? central.macetas.slice(0, 6) : []
    const lecturas = macetas.length
      ? await db.collection('lecturas')
        .find({ centralId: central._id, maceta: { $in: macetas.map((maceta) => maceta.nombre) } })
        .sort({ fecha: -1 })
        .toArray()
      : []
    const lecturasPorMaceta = new Map(macetas.map((maceta) => [maceta.nombre, []]))
    for (const lectura of lecturas) {
      const recientes = lecturasPorMaceta.get(lectura.maceta)
      if (recientes && recientes.length < 10) {
        const { _id, centralId, maceta, ...datos } = lectura
        recientes.push(datos)
      }
    }

    return {
      id: central._id.toString(),
      nombre: central.nombre,
      minutos: minutosDesde(central.ultimaConexion),
      macetas: macetas.map((maceta) => {
        const recientes = lecturasPorMaceta.get(maceta.nombre) ?? []
        const lectura = recientes[0]
        return {
          nombre: maceta.nombre,
          planta: maceta.planta,
          estado: 'bien',
          lecturas: recientes,
          ...(lectura ? { temperatura: lectura.temperatura, humedad: lectura.humedad } : {}),
        }
      }),
    }
  }))
}

export async function listarAmbientes(req, res) {
  const db = obtenerDB()
  const documentos = await db.collection('ambientes')
    .find({ usuarioId: req.usuario.id })
    .sort({ creadoEn: 1, _id: 1 })
    .toArray()

  const ambientes = await Promise.all(documentos.map(async (ambiente) => ({
    id: ambiente._id.toString(),
    nombre: ambiente.nombre,
    centrales: await centralesParaAmbiente(ambiente, db, req.usuario.id),
  })))

  res.json({ ok: true, ambientes })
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

  const nuevo = { usuarioId: req.usuario.id, nombre, creadoEn: new Date() }
  const resultado = await ambientes.insertOne(nuevo)
  res.status(201).json({
    ok: true,
    ambiente: { id: resultado.insertedId.toString(), nombre, centrales: [] },
  })
}
