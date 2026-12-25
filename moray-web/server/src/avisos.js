import { cuidadosDe, sensoresDe } from './cuidados.js'

export const MINUTOS_SIN_CONEXION = 5
export const AGUA_POR_DEFECTO = 20

export function limiteAgua(actuadores) {
  const limites = actuadores
    .filter((regla) => regla.bloqueo?.activo && regla.bloqueo.sensor === 'agua' && regla.bloqueo.comparador === 'baja')
    .map((regla) => regla.bloqueo.valor)
  return limites.length ? Math.max(...limites) : AGUA_POR_DEFECTO
}

export function avisosDe({ central, ambiente, ultimas, ahora = new Date() }) {
  const base = { centralId: central._id.toString(), central: central.nombre, ambiente: ambiente?.nombre ?? null }
  const avisos = []
  const ultima = central.ultimaConexion ? new Date(central.ultimaConexion) : null
  if (!ultima || ahora - ultima > MINUTOS_SIN_CONEXION * 60000) {
    avisos.push({ tipo: 'conexion', ...base, maceta: null, sensor: null, valor: null, min: null, max: null, fecha: ultima })
  }

  for (const maceta of Array.isArray(central.macetas) ? central.macetas : []) {
    const lectura = ultimas.get(maceta.nombre)
    if (!lectura) continue
    const { rangos, actuadores } = cuidadosDe(maceta, sensoresDe(maceta, [lectura]))
    const datos = { ...base, maceta: maceta.nombre, fecha: lectura.fecha }
    const limite = limiteAgua(actuadores)
    const aguaBaja = Number.isFinite(lectura.agua) && lectura.agua <= limite
    if (aguaBaja) {
      avisos.push({ tipo: 'agua', ...datos, sensor: 'agua', valor: lectura.agua, min: limite, max: null })
    }
    for (const [sensor, rango] of Object.entries(rangos)) {
      if (sensor === 'agua' && aguaBaja) continue
      const valor = lectura[sensor]
      if (Number.isFinite(valor) && (valor < rango.min || valor > rango.max)) {
        avisos.push({ tipo: 'rango', ...datos, sensor, valor, min: rango.min, max: rango.max })
      }
    }
  }
  return avisos
}
