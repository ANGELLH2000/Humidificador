import { cuidadosDe, limpiarClave, reglaPorDefecto } from '../cuidados.js'
import { limiteAgua } from '../avisos.js'
import { pronosticoDe, recomendacionDe, resumenSemana } from '../consejo.js'
import { fichasDe } from '../fichas.js'
import { RANGOS } from '../historial.js'
import { redactarConIA } from '../ia.js'
import { macetaDelUsuario } from './centralesController.js'

const NO_ENCONTRADA = { ok: false, mensaje: 'No se encontró la central o la maceta.' }

export async function obtenerConsejo(req, res) {
  const { db, centralId, maceta, sensores } = await macetaDelUsuario(req)
  if (!maceta) {
    return res.status(404).json(NO_ENCONTRADA)
  }
  const periodo = req.query.periodo === 'semana' ? 'semana' : 'hoy'
  const rango = RANGOS[periodo === 'semana' ? 'semana' : 'dia']
  const crudas = await db.collection('lecturas')
    .find({ centralId, maceta: maceta.nombre, fecha: { $gte: new Date(Date.now() - rango.horas * 3600000) } }, { projection: { _id: 0, centralId: 0, maceta: 0 } })
    .sort({ fecha: 1 })
    .toArray()
  const lecturas = crudas
  const clave = limpiarClave(maceta.planta ?? '')
  const ficha = (await fichasDe(db, req.usuario.id)).find((item) => item.id === clave)
  const { rangos, actuadores } = cuidadosDe(maceta, sensores)
  const pronostico = periodo === 'semana' ? null : pronosticoDe(crudas, limiteAgua(actuadores))
  const base = recomendacionDe({ nombre: maceta.nombre, lecturas, rangos, periodo, ficha })
  const ia = lecturas.length
    ? await redactarConIA(`${centralId}|${maceta.nombre}|${periodo}|${JSON.stringify(rangos)}|${base.replace(/\d+(\.\d+)?/g, '')}`, {
      planta: maceta.planta,
      periodo: periodo === 'semana' ? 'última semana' : 'hoy',
      rangosIdeales: rangos,
      resumen: recomendacionDe({ nombre: 'la planta', lecturas, rangos, periodo }),
    })
    : null
  const semana = periodo === 'semana' ? resumenSemana(lecturas, rangos) : null
  res.json({ ok: true, periodo, pronostico, recomendacion: { texto: ia ?? base, conIA: Boolean(ia), semana } })
}

export async function aplicarFicha(req, res) {
  const { db, centralId, indice, maceta, sensores } = await macetaDelUsuario(req)
  if (!maceta) {
    return res.status(404).json(NO_ENCONTRADA)
  }
  const clave = limpiarClave(typeof req.body?.ficha === 'string' ? req.body.ficha : '')
  const ficha = (await fichasDe(db, req.usuario.id)).find((item) => item.id === clave)
  if (!ficha) {
    return res.status(404).json({ ok: false, mensaje: 'No se encontró la ficha.' })
  }
  const guardados = maceta.cuidados ?? {}
  const rangos = { ...guardados.rangos, ...ficha.rangos }
  const actual = cuidadosDe(maceta, sensores)
  const completos = { ...actual.rangos, ...ficha.rangos }
  const actuadores = actual.actuadores.map((regla) => {
    const nueva = reglaPorDefecto(regla.nombre, completos, sensores)
    if (nueva.encender.sensor !== regla.encender.sensor) return regla
    return { ...regla, encender: { ...regla.encender, valor: nueva.encender.valor }, apagar: nueva.apagar }
  })
  const cuidados = { rangos, actuadores }
  await db.collection('centrales').updateOne({ _id: centralId }, { $set: { [`macetas.${indice}.cuidados`]: cuidados } })
  res.json({ ok: true, ...cuidadosDe({ ...maceta, cuidados }, sensores) })
}
