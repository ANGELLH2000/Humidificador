export const SENSORES = ['temperatura', 'humedad', 'suelo', 'agua', 'luz', 'uv', 'ph']
export const MODOS = ['automatico', 'encendido', 'apagado']
export const COMPARADORES = ['baja', 'sube']
export const MINIMO_AGUA = 10

const GENERICA = {
  temperatura: [15, 28],
  humedad: [40, 70],
  suelo: [30, 60],
  agua: [20, 100],
  luz: [1000, 20000],
  uv: [0, 6],
  ph: [5.5, 7],
}

export const POR_PLANTA = {
  helecho: { temperatura: [16, 24], humedad: [50, 80], suelo: [40, 70], luz: [500, 10000], uv: [0, 3], ph: [5, 6.5] },
  monstera: { temperatura: [18, 27], humedad: [50, 75], suelo: [30, 60], luz: [2000, 15000], uv: [0, 4], ph: [5.5, 7] },
  orquidea: { temperatura: [18, 28], humedad: [50, 80], suelo: [20, 50], luz: [2000, 15000], uv: [0, 4], ph: [5.5, 6.5] },
  poto: { temperatura: [18, 29], humedad: [40, 70], suelo: [30, 60], luz: [1000, 15000], uv: [0, 4], ph: [6, 7] },
  cactus: { temperatura: [18, 32], humedad: [10, 40], suelo: [5, 25], luz: [10000, 60000], uv: [2, 10], ph: [6, 7.5] },
  suculenta: { temperatura: [18, 30], humedad: [20, 50], suelo: [10, 30], luz: [8000, 50000], uv: [2, 9], ph: [6, 7.5] },
  aloe: { temperatura: [18, 30], humedad: [20, 50], suelo: [10, 30], luz: [8000, 50000], uv: [2, 9], ph: [6, 7.5] },
  albahaca: { temperatura: [18, 28], humedad: [40, 70], suelo: [40, 70], luz: [10000, 40000], uv: [2, 8], ph: [6, 7.5] },
  tomate: { temperatura: [18, 27], humedad: [50, 75], suelo: [50, 80], luz: [15000, 60000], uv: [3, 9], ph: [6, 6.8] },
  fresa: { temperatura: [15, 26], humedad: [50, 75], suelo: [50, 75], luz: [10000, 40000], uv: [2, 8], ph: [5.5, 6.8] },
  girasol: { temperatura: [18, 30], humedad: [40, 70], suelo: [40, 70], luz: [20000, 70000], uv: [3, 10], ph: [6, 7.5] },
  sedum: { temperatura: [18, 24], humedad: [30, 50], suelo: [10, 30], luz: [8000, 50000], uv: [2, 9], ph: [6, 7.5] },
  syngonium: { temperatura: [18, 24], humedad: [50, 70], suelo: [30, 60], luz: [2000, 15000], uv: [0, 4], ph: [5.5, 6.5] },
}

export const limpiarClave = (texto = '') => texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
const redondear = (valor) => Math.round(valor * 10) / 10

export function rangosPorDefecto(planta, sensores) {
  const propios = POR_PLANTA[limpiarClave(planta)] ?? {}
  return Object.fromEntries(sensores.map((sensor) => {
    const [min, max] = propios[sensor] ?? GENERICA[sensor]
    return [sensor, { min, max }]
  }))
}

function sensorPreferido(sensores, preferidos) {
  return preferidos.find((sensor) => sensores.includes(sensor)) ?? sensores[0] ?? ''
}

export function reglaPorDefecto(actuador, rangos, sensores) {
  const nombre = limpiarClave(actuador)
  const medio = (sensor) => (rangos[sensor] ? redondear((rangos[sensor].min + rangos[sensor].max) / 2) : 0)
  const bloqueoAgua = sensores.includes('agua')
    ? { activo: true, sensor: 'agua', comparador: 'baja', valor: 20 }
    : { activo: false, sensor: sensores[0] ?? '', comparador: 'baja', valor: 0 }

  if (nombre.includes('humidif')) {
    const sensor = sensorPreferido(sensores, ['humedad'])
    return { nombre: actuador, modo: 'automatico', encender: { sensor, comparador: 'baja', valor: rangos[sensor]?.min ?? 0 }, apagar: medio(sensor), bloqueo: bloqueoAgua }
  }
  if (nombre.includes('ventil')) {
    const sensor = sensorPreferido(sensores, ['temperatura'])
    const max = rangos[sensor]?.max ?? 0
    return { nombre: actuador, modo: 'automatico', encender: { sensor, comparador: 'sube', valor: max + 2 }, apagar: max - 1, bloqueo: { activo: false, sensor, comparador: 'baja', valor: 0 } }
  }
  if (nombre.includes('riego') || nombre.includes('bomba')) {
    const sensor = sensorPreferido(sensores, ['suelo'])
    return { nombre: actuador, modo: 'automatico', encender: { sensor, comparador: 'baja', valor: rangos[sensor]?.min ?? 0 }, apagar: medio(sensor), bloqueo: bloqueoAgua }
  }
  const sensor = sensores[0] ?? ''
  return { nombre: actuador, modo: 'apagado', encender: { sensor, comparador: 'baja', valor: rangos[sensor]?.min ?? 0 }, apagar: medio(sensor), bloqueo: { activo: false, sensor, comparador: 'baja', valor: 0 } }
}

export function cuidadosDe(maceta, sensores) {
  const actuadores = Array.isArray(maceta.actuadores) ? maceta.actuadores : []
  const porDefectoRangos = rangosPorDefecto(maceta.planta, sensores)
  const guardados = maceta.cuidados ?? {}
  const rangos = Object.fromEntries(sensores.map((sensor) => [sensor, guardados.rangos?.[sensor] ?? porDefectoRangos[sensor]]))
  const porDefectoActuadores = actuadores.map((actuador) => reglaPorDefecto(actuador, porDefectoRangos, sensores))
  const reglas = actuadores.map((actuador, indice) => {
    const guardada = guardados.actuadores?.find((regla) => regla.nombre === actuador)
    return guardada && sensores.includes(guardada.encender.sensor) ? guardada : porDefectoActuadores[indice]
  })
  return { sensores, rangos, actuadores: reglas, porDefecto: { rangos: porDefectoRangos, actuadores: porDefectoActuadores } }
}

export function estadoDe(lectura, rangos) {
  if (!lectura) return 'bien'
  const fuera = Object.entries(rangos).some(([sensor, rango]) =>
    Number.isFinite(lectura[sensor]) && (lectura[sensor] < rango.min || lectura[sensor] > rango.max))
  return fuera ? 'atencion' : 'bien'
}

const numero = (valor) => Number.isFinite(valor)

export function validarCuidados(cuerpo, sensores, actuadores) {
  const rangosEntrada = cuerpo?.rangos ?? {}
  const rangos = {}
  for (const sensor of sensores) {
    const rango = rangosEntrada[sensor]
    if (!rango) continue
    if (!numero(rango.min) || !numero(rango.max) || rango.min >= rango.max) {
      return { error: 'Cada mínimo debe ser menor que su máximo.' }
    }
    rangos[sensor] = { min: rango.min, max: rango.max }
  }

  const reglas = []
  for (const regla of Array.isArray(cuerpo?.actuadores) ? cuerpo.actuadores : []) {
    if (!actuadores.includes(regla?.nombre)) continue
    const { modo, encender, apagar, bloqueo } = regla
    if (!MODOS.includes(modo) || !sensores.includes(encender?.sensor) || !COMPARADORES.includes(encender?.comparador) ||
      !numero(encender?.valor) || !numero(apagar) || typeof bloqueo?.activo !== 'boolean' ||
      (bloqueo.activo && (!sensores.includes(bloqueo.sensor) || !COMPARADORES.includes(bloqueo.comparador) || !numero(bloqueo.valor)))) {
      return { error: `Revisa las reglas de ${regla.nombre}.` }
    }
    if (bloqueo.activo && bloqueo.sensor === 'agua' && bloqueo.comparador === 'baja' && bloqueo.valor < MINIMO_AGUA) {
      return { error: `El bloqueo por agua no puede bajar de ${MINIMO_AGUA} %.` }
    }
    reglas.push({
      nombre: regla.nombre,
      modo,
      encender: { sensor: encender.sensor, comparador: encender.comparador, valor: encender.valor },
      apagar,
      bloqueo: bloqueo.activo
        ? { activo: true, sensor: bloqueo.sensor, comparador: bloqueo.comparador, valor: bloqueo.valor }
        : { activo: false, sensor: bloqueo.sensor ?? '', comparador: bloqueo.comparador ?? 'baja', valor: numero(bloqueo.valor) ? bloqueo.valor : 0 },
    })
  }
  return { cuidados: { rangos, actuadores: reglas } }
}

const sinSeparadores = (texto) => String(texto).replace(/[|;"\\]/g, '')

export function reglasParaCentral(macetas, sensoresDe) {
  return macetas.flatMap((maceta) => {
    const { actuadores } = cuidadosDe(maceta, sensoresDe(maceta))
    return actuadores.map((regla) => [
      sinSeparadores(maceta.enEquipo ?? maceta.nombre),
      sinSeparadores(regla.nombre),
      regla.modo,
      regla.encender.sensor,
      regla.encender.comparador,
      regla.encender.valor,
      regla.apagar,
      regla.bloqueo.activo ? 1 : 0,
      regla.bloqueo.sensor,
      regla.bloqueo.comparador,
      regla.bloqueo.valor,
    ].join('|'))
  }).join(';')
}

export function sensoresDe(maceta, lecturas = []) {
  const anunciados = Array.isArray(maceta.sensores) ? maceta.sensores : []
  const vistos = anunciados.length
    ? anunciados
    : lecturas.flatMap((lectura) => Object.keys(lectura).filter((clave) => Number.isFinite(lectura[clave])))
  return SENSORES.filter((sensor) => vistos.includes(sensor))
}
