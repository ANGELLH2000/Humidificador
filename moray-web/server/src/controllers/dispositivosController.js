import { createHash, randomBytes, randomInt } from 'node:crypto'
import { ObjectId } from 'mongodb'
import { obtenerDB } from '../config/db.js'
import { SENSORES, reglasParaCentral } from '../cuidados.js'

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

function listaDeActuadores(valor) {
  if (!Array.isArray(valor)) return []
  const nombres = valor
    .filter((nombre) => typeof nombre === 'string')
    .map((nombre) => nombre.trim())
    .filter((nombre) => nombre.length >= 1 && nombre.length <= 20 && !/[|;"\\]/.test(nombre))
  return [...new Set(nombres)].slice(0, 8)
}

export async function anunciar(req, res) {
  const clave = req.headers['x-clave']
  const { centralId, macetas } = req.body ?? {}
  if (typeof clave !== 'string' || !ObjectId.isValid(centralId) || !Array.isArray(macetas)) {
    return res.status(400).json({ ok: false, mensaje: 'Anuncio no válido.' })
  }

  const centrales = obtenerDB().collection('centrales')
  const central = await centrales.findOne({ _id: new ObjectId(centralId), claveHash: resumir(clave) })
  if (!central) {
    return res.status(401).json({ ok: false, mensaje: 'Central no reconocida.' })
  }

  const propias = Array.isArray(central.macetas) ? central.macetas.map((maceta) => ({ ...maceta })) : []
  const cambios = {}
  for (const anuncio of macetas) {
    const indice = propias.findIndex((maceta) => (maceta.enEquipo ?? maceta.nombre) === anuncio?.maceta)
    if (indice < 0) continue
    const sensores = Array.isArray(anuncio.sensores) ? SENSORES.filter((sensor) => anuncio.sensores.includes(sensor)) : []
    const actuadores = listaDeActuadores(anuncio.actuadores)
    propias[indice].sensores = sensores
    propias[indice].actuadores = actuadores
    cambios[`macetas.${indice}.sensores`] = sensores
    cambios[`macetas.${indice}.actuadores`] = actuadores
  }
  await centrales.updateOne({ _id: central._id }, { $set: { ...cambios, ultimaConexion: new Date() } })
  res.json({ ok: true, reglas: reglasParaCentral(propias, (maceta) => maceta.sensores ?? []) })
}
