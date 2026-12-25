import { createHash, randomBytes, randomInt } from 'node:crypto'
import { ObjectId } from 'mongodb'
import { obtenerDB } from '../config/db.js'
import { SENSORES, reglasParaCentral } from '../cuidados.js'

const VIGENCIA = 10 * 60 * 1000
const MAX_FALLOS = 10
const CAPACIDAD_POR_DEFECTO = 6
const CAPACIDAD_MAXIMA = 48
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

const esCapacidad = (valor) => Number.isInteger(valor) && valor >= 1 && valor <= CAPACIDAD_MAXIMA

const esMaceta = (nombre, planta) => typeof nombre === 'string' && nombre.trim().length >= 1 && nombre.trim().length <= 12 &&
  typeof planta === 'string' && planta.length <= 20

function datosDeCentral(cuerpo) {
  const nombre = typeof cuerpo?.nombre === 'string' ? cuerpo.nombre.trim() : ''
  const macetas = Array.isArray(cuerpo?.macetas) ? cuerpo.macetas : []
  const capacidad = cuerpo?.capacidad ?? CAPACIDAD_POR_DEFECTO
  const validas = esCapacidad(capacidad) && macetas.length >= 1 && macetas.length <= capacidad &&
    macetas.every((maceta) => esMaceta(maceta?.nombre, maceta?.planta))
  if (nombre.length < 1 || nombre.length > 16 || !validas) return null
  return { nombre, capacidad, macetas: macetas.map((maceta) => ({ nombre: maceta.nombre.trim(), planta: maceta.planta })) }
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
  const capacidad = esCapacidad(req.body.capacidad) ? req.body.capacidad : central.capacidad ?? CAPACIDAD_POR_DEFECTO
  const nuevas = []
  for (const anuncio of macetas) {
    const indice = propias.findIndex((maceta) => (maceta.enEquipo ?? maceta.nombre) === anuncio?.maceta)
    const sensores = Array.isArray(anuncio?.sensores) ? SENSORES.filter((sensor) => anuncio.sensores.includes(sensor)) : []
    const actuadores = listaDeActuadores(anuncio?.actuadores)
    if (indice < 0) {
      const planta = anuncio?.planta ?? 'generica'
      if (propias.length >= capacidad || !esMaceta(anuncio?.maceta, planta)) continue
      const nombre = anuncio.maceta.trim()
      if (nombre !== anuncio.maceta || propias.some((maceta) => maceta.nombre === nombre)) continue
      const nueva = { nombre, planta, sensores, actuadores }
      propias.push(nueva)
      nuevas.push(nueva)
      continue
    }
    propias[indice].sensores = sensores
    propias[indice].actuadores = actuadores
    cambios[`macetas.${indice}.sensores`] = sensores
    cambios[`macetas.${indice}.actuadores`] = actuadores
  }
  await centrales.updateOne({ _id: central._id }, { $set: { ...cambios, capacidad, ultimaConexion: new Date() } })
  if (nuevas.length) {
    await centrales.updateOne({ _id: central._id }, { $push: { macetas: { $each: nuevas } } })
  }
  res.json({ ok: true, reglas: reglasParaCentral(propias, (maceta) => maceta.sensores ?? []) })
}
