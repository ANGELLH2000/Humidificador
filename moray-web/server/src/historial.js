import { SENSORES } from './cuidados.js'

export const RANGOS = {
  dia: { horas: 24, minutos: 15 },
  semana: { horas: 24 * 7, minutos: 60 },
}

export function agruparLecturas(lecturas, minutos) {
  const tamano = minutos * 60000
  const grupos = new Map()
  for (const lectura of lecturas) {
    const inicio = Math.floor(new Date(lectura.fecha).getTime() / tamano) * tamano
    if (!grupos.has(inicio)) grupos.set(inicio, [])
    grupos.get(inicio).push(lectura)
  }
  return [...grupos.entries()].sort(([a], [b]) => a - b).map(([inicio, grupo]) => {
    const salida = { fecha: new Date(inicio) }
    for (const sensor of SENSORES) {
      const valores = grupo.map((lectura) => lectura[sensor]).filter(Number.isFinite)
      if (valores.length) salida[sensor] = Math.round((valores.reduce((suma, valor) => suma + valor, 0) / valores.length) * 10) / 10
    }
    const conActuadores = grupo.filter((lectura) => lectura.actuadores)
    if (conActuadores.length) salida.actuadores = conActuadores[conActuadores.length - 1].actuadores
    return salida
  })
}
