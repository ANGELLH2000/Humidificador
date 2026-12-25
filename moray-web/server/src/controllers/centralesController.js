import { ObjectId } from 'mongodb'
import { obtenerDB } from '../config/db.js'
import { cuidadosDe, sensoresDe, validarCuidados } from '../cuidados.js'
import { RANGOS, agruparLecturas } from '../historial.js'

export async function listarCentralesNuevas(req, res) {
  const centrales = await obtenerDB().collection('centrales')
    .find({ usuarioId: req.usuario.id, ambienteId: null })
    .sort({ creadoEn: 1, _id: 1 })
    .toArray()

  res.json({
    ok: true,
    centrales: centrales.map((central) => ({
      id: central._id.toString(),
      nombre: central.nombre,
      macetas: central.macetas,
    })),
  })
}

export async function listarLecturasMaceta(req, res) {
  const { id, nombre } = req.params
  if (!ObjectId.isValid(id) || typeof nombre !== 'string' || !nombre.trim()) {
    return res.status(404).json({ ok: false, mensaje: 'No se encontró la central o la maceta.' })
  }

  const db = obtenerDB()
  const centralId = new ObjectId(id)
  const central = await db.collection('centrales').findOne({ _id: centralId, usuarioId: req.usuario.id })
  if (!central || !central.macetas?.some((maceta) => maceta.nombre === nombre)) {
    return res.status(404).json({ ok: false, mensaje: 'No se encontró la central o la maceta.' })
  }

  const rango = RANGOS[req.query.rango]
  if (rango) {
    const desde = new Date(Date.now() - rango.horas * 3600000)
    const crudas = await db.collection('lecturas')
      .find({ centralId, maceta: nombre, fecha: { $gte: desde } }, { projection: { _id: 0, centralId: 0, maceta: 0 } })
      .sort({ fecha: 1 })
      .toArray()
    return res.json({ ok: true, rango: req.query.rango, intervalo: rango.minutos, lecturas: agruparLecturas(crudas, rango.minutos) })
  }

  const lecturas = await db.collection('lecturas')
    .find({ centralId, maceta: nombre })
    .sort({ fecha: -1, _id: -1 })
    .limit(req.query.todo === '1' ? 0 : 500)
    .toArray()

  const lecturasPublicas = lecturas.reverse().map((lectura) => {
    const salida = { ...lectura }
    delete salida._id
    delete salida.centralId
    delete salida.maceta
    return salida
  })
  res.json({ ok: true, lecturas: lecturasPublicas })
}

export async function asignarCentral(req, res) {
  const { id } = req.params
  const ambienteId = req.body?.ambienteId
  if (!ObjectId.isValid(id) || typeof ambienteId !== 'string' || !ObjectId.isValid(ambienteId)) {
    return res.status(404).json({ ok: false, mensaje: 'No se encontró la central o el ambiente.' })
  }

  const db = obtenerDB()
  const centrales = db.collection('centrales')
  const ambientes = db.collection('ambientes')
  const [central, ambiente] = await Promise.all([
    centrales.findOne({ _id: new ObjectId(id), usuarioId: req.usuario.id, ambienteId: null }),
    ambientes.findOne({ _id: new ObjectId(ambienteId), usuarioId: req.usuario.id }),
  ])
  if (!central || !ambiente) {
    return res.status(404).json({ ok: false, mensaje: 'No se encontró la central o el ambiente.' })
  }

  const resultado = await centrales.updateOne(
    { _id: central._id, usuarioId: req.usuario.id, ambienteId: null },
    { $set: { ambienteId: ambiente._id.toString() } },
  )
  if (!resultado.modifiedCount) {
    return res.status(404).json({ ok: false, mensaje: 'No se encontró la central o el ambiente.' })
  }

  res.json({ ok: true, central: { id: central._id.toString(), nombre: central.nombre, ambienteId: ambiente._id.toString() } })
}

export async function renombrarCentral(req, res) {
  const { id } = req.params
  const valor = req.body?.nombre
  const nombre = typeof valor === 'string' ? valor.trim() : ''
  const longitud = Array.from(nombre).length
  if (longitud < 1 || longitud > 16) {
    return res.status(400).json({ ok: false, mensaje: 'El nombre debe tener entre 1 y 16 caracteres.' })
  }
  if (!ObjectId.isValid(id)) {
    return res.status(404).json({ ok: false, mensaje: 'No se encontró la central.' })
  }

  const resultado = await obtenerDB().collection('centrales').updateOne(
    { _id: new ObjectId(id), usuarioId: req.usuario.id },
    { $set: { nombre } },
  )
  if (!resultado.matchedCount) {
    return res.status(404).json({ ok: false, mensaje: 'No se encontró la central.' })
  }

  res.json({ ok: true, central: { id, nombre } })
}

export async function editarMaceta(req, res) {
  const { id, nombre: anterior } = req.params
  const nombre = typeof req.body?.nombre === 'string' ? req.body.nombre.trim() : ''
  const planta = typeof req.body?.planta === 'string' ? req.body.planta : ''
  if (nombre.length < 1 || nombre.length > 12 || planta.length < 1 || planta.length > 20) {
    return res.status(400).json({ ok: false, mensaje: 'El nombre debe tener entre 1 y 12 caracteres y la planta ser válida.' })
  }
  if (!ObjectId.isValid(id)) {
    return res.status(404).json({ ok: false, mensaje: 'No se encontró la central o la maceta.' })
  }

  const db = obtenerDB()
  const centralId = new ObjectId(id)
  const central = await db.collection('centrales').findOne({ _id: centralId, usuarioId: req.usuario.id })
  const indice = central?.macetas?.findIndex((maceta) => maceta.nombre === anterior) ?? -1
  if (indice < 0) {
    return res.status(404).json({ ok: false, mensaje: 'No se encontró la central o la maceta.' })
  }
  if (central.macetas.some((maceta, i) => i !== indice && maceta.nombre.toLowerCase() === nombre.toLowerCase())) {
    return res.status(409).json({ ok: false, mensaje: 'Ya hay una maceta con ese nombre en esta central.' })
  }

  const enEquipo = central.macetas[indice].enEquipo ?? anterior
  await db.collection('centrales').updateOne(
    { _id: centralId },
    { $set: { [`macetas.${indice}.nombre`]: nombre, [`macetas.${indice}.planta`]: planta, [`macetas.${indice}.enEquipo`]: enEquipo } },
  )
  if (nombre !== anterior) {
    await db.collection('lecturas').updateMany({ centralId, maceta: anterior }, { $set: { maceta: nombre } })
  }
  res.json({ ok: true, maceta: { nombre, planta } })
}

export async function macetaDelUsuario(req) {
  const { id, nombre } = req.params
  if (!ObjectId.isValid(id)) return {}
  const db = obtenerDB()
  const centralId = new ObjectId(id)
  const central = await db.collection('centrales').findOne({ _id: centralId, usuarioId: req.usuario.id })
  const indice = central?.macetas?.findIndex((maceta) => maceta.nombre === nombre) ?? -1
  if (indice < 0) return {}
  const maceta = central.macetas[indice]
  const lecturas = Array.isArray(maceta.sensores) && maceta.sensores.length
    ? []
    : await db.collection('lecturas').find({ centralId, maceta: nombre }).sort({ fecha: -1 }).limit(20).toArray()
  return { db, centralId, indice, maceta, sensores: sensoresDe(maceta, lecturas) }
}

export async function obtenerCuidados(req, res) {
  const { maceta, sensores } = await macetaDelUsuario(req)
  if (!maceta) {
    return res.status(404).json({ ok: false, mensaje: 'No se encontró la central o la maceta.' })
  }
  res.json({ ok: true, ...cuidadosDe(maceta, sensores) })
}

export async function guardarCuidados(req, res) {
  const { db, centralId, indice, maceta, sensores } = await macetaDelUsuario(req)
  if (!maceta) {
    return res.status(404).json({ ok: false, mensaje: 'No se encontró la central o la maceta.' })
  }
  const actuadores = Array.isArray(maceta.actuadores) ? maceta.actuadores : []
  const { error, cuidados } = validarCuidados(req.body, sensores, actuadores)
  if (error) {
    return res.status(400).json({ ok: false, mensaje: error })
  }
  await db.collection('centrales').updateOne({ _id: centralId }, { $set: { [`macetas.${indice}.cuidados`]: cuidados } })
  res.json({ ok: true, ...cuidadosDe({ ...maceta, cuidados }, sensores) })
}

export async function eliminarCentral(req, res) {
  const { id } = req.params
  if (!ObjectId.isValid(id)) {
    return res.status(404).json({ ok: false, mensaje: 'No se encontró la central.' })
  }

  const db = obtenerDB()
  const centralId = new ObjectId(id)
  const central = await db.collection('centrales').findOne({ _id: centralId, usuarioId: req.usuario.id })
  if (!central) {
    return res.status(404).json({ ok: false, mensaje: 'No se encontró la central.' })
  }

  await db.collection('lecturas').deleteMany({ centralId })
  await db.collection('centrales').deleteOne({ _id: centralId })
  res.json({ ok: true })
}
