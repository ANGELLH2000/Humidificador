import { ObjectId } from 'mongodb'
import { obtenerDB } from '../config/db.js'
import { resumir } from './dispositivosController.js'

const SENSORES = ['temperatura', 'humedad', 'suelo', 'agua', 'luz', 'uv', 'ph']

function estadoActuadores(valor, anunciados) {
  if (!valor || typeof valor !== 'object' || Array.isArray(valor)) return null
  const permitidos = Array.isArray(anunciados) && anunciados.length ? anunciados : null
  const estado = Object.fromEntries(Object.entries(valor)
    .map(([nombre, encendido]) => [nombre.trim(), encendido])
    .filter(([nombre, encendido]) => typeof encendido === 'boolean' && nombre.length >= 1 && nombre.length <= 20 &&
      !/[|;"\\.$]/.test(nombre) && (!permitidos || permitidos.includes(nombre)))
    .slice(0, 8))
  return Object.keys(estado).length ? estado : null
}

export async function recibirLectura(req, res) {
  const clave = req.headers['x-clave']
  const { centralId, maceta } = req.body ?? {}
  const valores = Object.fromEntries(
    SENSORES.filter((sensor) => Number.isFinite(req.body?.[sensor])).map((sensor) => [sensor, req.body[sensor]]),
  )
  if (typeof clave !== 'string' || !ObjectId.isValid(centralId) || typeof maceta !== 'string' || !Object.keys(valores).length) {
    return res.status(400).json({ ok: false, mensaje: 'Lectura no válida.' })
  }

  const db = obtenerDB()
  const fecha = new Date()
  const centrales = db.collection('centrales')
  const central = await centrales.findOne({ _id: new ObjectId(centralId), claveHash: resumir(clave) })
  const registrada = central?.macetas?.find((item) => (item.enEquipo ?? item.nombre) === maceta)
  if (!registrada) {
    return res.status(401).json({ ok: false, mensaje: 'Central no reconocida.' })
  }
  await centrales.updateOne({ _id: central._id }, { $set: { ultimaConexion: fecha } })

  const actuadores = estadoActuadores(req.body?.actuadores, registrada.actuadores)
  await db.collection('lecturas').insertOne({ centralId: central._id, maceta: registrada.nombre, ...valores, ...(actuadores ? { actuadores } : {}), fecha })
  res.status(201).json({ ok: true })
}
