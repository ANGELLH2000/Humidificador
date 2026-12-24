import { createHash, randomBytes, randomInt } from 'node:crypto'
import { obtenerDB } from '../config/db.js'

const VIGENCIA = 10 * 60 * 1000
const MAX_FALLOS = 10
const fallos = new Map()

export const resumir = (clave) => createHash('sha256').update(clave).digest('hex')

export async function generarCodigo(req, res) {
  const codigos = obtenerDB().collection('emparejamientos')
  await codigos.deleteMany({ $or: [{ usuarioId: req.usuario.id }, { expira: { $lte: new Date() } }] })

  let codigo
  do {
    codigo = String(randomInt(0, 1000000)).padStart(6, '0')
  } while (await codigos.findOne({ codigo }))

  const expira = new Date(Date.now() + VIGENCIA)
  await codigos.insertOne({ codigo, usuarioId: req.usuario.id, expira })
  res.status(201).json({ ok: true, codigo, expira })
}

function datosDeCentral(cuerpo) {
  const nombre = typeof cuerpo?.nombre === 'string' ? cuerpo.nombre.trim() : ''
  const macetas = Array.isArray(cuerpo?.macetas) ? cuerpo.macetas : []
  const validas = macetas.length >= 1 && macetas.length <= 6 && macetas.every((maceta) =>
    typeof maceta?.nombre === 'string' && maceta.nombre.trim().length >= 1 && maceta.nombre.trim().length <= 12 &&
    typeof maceta.planta === 'string' && maceta.planta.length <= 20)
  if (nombre.length < 1 || nombre.length > 16 || !validas) return null
  return { nombre, macetas: macetas.map((maceta) => ({ nombre: maceta.nombre.trim(), planta: maceta.planta })) }
}

export async function emparejar(req, res) {
  const ahora = Date.now()
  const previo = fallos.get(req.ip)
  const registro = previo && previo.hasta > ahora ? previo : { cuenta: 0, hasta: ahora + VIGENCIA }
  if (registro.cuenta >= MAX_FALLOS) {
    return res.status(429).json({ ok: false, mensaje: 'Demasiados intentos. Espera unos minutos.' })
  }

  const datos = datosDeCentral(req.body)
  if (!datos || typeof req.body.codigo !== 'string') {
    return res.status(400).json({ ok: false, mensaje: 'Datos de la central no válidos.' })
  }

  const db = obtenerDB()
  const pedido = await db.collection('emparejamientos')
    .findOneAndDelete({ codigo: req.body.codigo, expira: { $gt: new Date() } })
  if (!pedido) {
    fallos.set(req.ip, { ...registro, cuenta: registro.cuenta + 1 })
    return res.status(404).json({ ok: false, mensaje: 'Código no válido o vencido.' })
  }

  const clave = randomBytes(24).toString('hex')
  const resultado = await db.collection('centrales').insertOne({
    usuarioId: pedido.usuarioId,
    ambienteId: null,
    ...datos,
    claveHash: resumir(clave),
    ultimaConexion: new Date(),
    creadoEn: new Date(),
  })
  res.status(201).json({ ok: true, centralId: resultado.insertedId.toString(), clave })
}
