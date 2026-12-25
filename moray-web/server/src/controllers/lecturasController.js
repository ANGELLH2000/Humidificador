import { ObjectId } from 'mongodb'
import { obtenerDB } from '../config/db.js'
import { resumir } from './dispositivosController.js'

const SENSORES = ['temperatura', 'humedad', 'suelo', 'agua', 'luz', 'uv', 'ph']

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

  await db.collection('lecturas').insertOne({ centralId: central._id, maceta: registrada.nombre, ...valores, fecha })
  res.status(201).json({ ok: true })
}
