import { obtenerDB } from '../config/db.js'
import { avisosDe } from '../avisos.js'

export async function listarAvisos(req, res) {
  const db = obtenerDB()
  const centrales = await db.collection('centrales')
    .find({ usuarioId: req.usuario.id, ambienteId: { $ne: null } })
    .sort({ creadoEn: 1, _id: 1 })
    .toArray()
  const ambientes = await db.collection('ambientes').find({ usuarioId: req.usuario.id }).toArray()
  const ambientesPorId = new Map(ambientes.map((ambiente) => [ambiente._id.toString(), ambiente]))
  const ultimas = centrales.length
    ? await db.collection('lecturas').aggregate([
      { $match: { centralId: { $in: centrales.map((central) => central._id) } } },
      { $sort: { fecha: -1 } },
      { $group: { _id: { centralId: '$centralId', maceta: '$maceta' }, lectura: { $first: '$$ROOT' } } },
    ]).toArray()
    : []

  const ahora = new Date()
  const avisos = centrales.flatMap((central) => avisosDe({
    central,
    ambiente: ambientesPorId.get(central.ambienteId),
    ultimas: new Map(ultimas
      .filter((item) => item._id.centralId.equals(central._id))
      .map((item) => [item._id.maceta, item.lectura])),
    ahora,
  }))
  res.json({ ok: true, avisos })
}
