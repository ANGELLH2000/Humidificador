import { SENSORES } from './cuidados.js'

const HORA = 3600000
const VENTANA_PRONOSTICO = 6 * HORA
const MINIMO_PUNTOS = 4
const MINIMA_DURACION = HORA / 2
const SALTO_RECARGA = 5
const BAJADA_MINIMA = 0.2
const SIN_LECTURAS = 30 * 60000

const ARTICULOS = {
  temperatura: 'la temperatura',
  humedad: 'el aire',
  suelo: 'la tierra',
  agua: 'el depósito',
  luz: 'la luz',
  uv: 'el índice UV',
  ph: 'el pH',
}

const UNIDADES = { temperatura: ' °C', humedad: ' %', suelo: ' %', agua: ' %', luz: ' lux', uv: '', ph: '' }

const PROBLEMAS = {
  temperatura: { baja: ['hace frío', 'lleva la maceta a un lugar más abrigado'], alta: ['hace calor', 'aleja la maceta del sol fuerte y ventila'] },
  humedad: { baja: ['el aire está seco', 'aleja la maceta de la ventana y de las corrientes de aire'], alta: ['el aire está muy húmedo', 'dale más ventilación a la maceta'] },
  suelo: { baja: ['la tierra está seca', 'riega la maceta hoy'], alta: ['la tierra está muy mojada', 'no riegues por ahora y revisa que drene'] },
  agua: { baja: ['queda poca agua en el depósito', 'rellénalo'], alta: ['el depósito está muy lleno', 'no le eches más agua'] },
  luz: { baja: ['le falta luz', 'acerca la maceta a una ventana'], alta: ['recibe demasiada luz', 'mueve la maceta a un sitio con más sombra'] },
  uv: { baja: ['le llega poco sol', 'acerca la maceta a una ventana'], alta: ['el sol está muy fuerte', 'quita la maceta del sol directo'] },
  ph: { baja: ['la tierra está ácida', 'revisa el sustrato'], alta: ['la tierra está alcalina', 'revisa el sustrato'] },
}

const redondear = (valor) => Math.round(valor * 10) / 10
const conValor = (lecturas, sensor) => lecturas.filter((lectura) => Number.isFinite(lectura[sensor]))
const promedio = (valores) => valores.reduce((suma, valor) => suma + valor, 0) / valores.length
const unir = (partes) => (partes.length > 1 ? `${partes.slice(0, -1).join(', ')} y ${partes.at(-1)}` : partes[0] ?? '')
const mayuscula = (texto) => texto.charAt(0).toUpperCase() + texto.slice(1)

export function pronosticoDe(lecturas, limite, ahora = new Date()) {
  const todas = conValor(lecturas, 'agua').map((lectura) => ({ fecha: new Date(lectura.fecha), valor: lectura.agua }))
  if (!todas.length) return null
  const ultima = todas.at(-1)
  const base = { limite, actual: ultima.valor, puntos: [], llegada: null }
  if (ahora - ultima.fecha > SIN_LECTURAS) return { ...base, estado: 'sin-lecturas' }

  const recientes = todas.filter((punto) => ultima.fecha - punto.fecha <= VENTANA_PRONOSTICO)
  let desde = 0
  for (let i = 1; i < recientes.length; i++) {
    if (recientes[i].valor - recientes[i - 1].valor > SALTO_RECARGA) desde = i
  }
  const puntos = recientes.slice(desde)
  const paso = Math.max(1, Math.ceil(puntos.length / 40))
  base.puntos = puntos.filter((_, i) => i % paso === 0 || i === puntos.length - 1)

  if (ultima.valor <= limite) return { ...base, estado: 'en-limite' }
  if (puntos.length < MINIMO_PUNTOS || ultima.fecha - puntos[0].fecha < MINIMA_DURACION) return { ...base, estado: 'pocas' }

  const horas = puntos.map((punto) => (punto.fecha - puntos[0].fecha) / HORA)
  const valores = puntos.map((punto) => punto.valor)
  const mediaX = promedio(horas)
  const mediaY = promedio(valores)
  const arriba = horas.reduce((suma, x, i) => suma + (x - mediaX) * (valores[i] - mediaY), 0)
  const abajo = horas.reduce((suma, x) => suma + (x - mediaX) ** 2, 0)
  const pendiente = abajo ? arriba / abajo : 0
  if (pendiente > -BAJADA_MINIMA) return { ...base, estado: 'estable' }

  const faltan = (ultima.valor - limite) / -pendiente
  if (faltan > 24 * 7) return { ...base, estado: 'estable' }
  return { ...base, estado: 'baja', llegada: new Date(ultima.fecha.getTime() + faltan * HORA) }
}

function fueraDeRango(sensor, valor, rango) {
  if (!rango || !Number.isFinite(valor)) return null
  if (valor < rango.min) return 'baja'
  if (valor > rango.max) return 'alta'
  return null
}

function deHoy(nombre, lecturas, rangos) {
  const ultima = lecturas.at(-1)
  const malos = []
  const buenos = []
  for (const sensor of SENSORES) {
    if (!Number.isFinite(ultima[sensor])) continue
    const lado = fueraDeRango(sensor, ultima[sensor], rangos[sensor])
    if (lado === 'baja' && (sensor === 'luz' || sensor === 'uv')) continue
    if (lado) malos.push({ sensor, lado, valor: ultima[sensor] })
    else if (rangos[sensor]) buenos.push(sensor)
  }

  const frases = []
  if (!malos.length) {
    frases.push(`${nombre} está bien: ${unir(buenos.map((sensor) => ARTICULOS[sensor]))} dentro de su rango.`)
  } else {
    const detalle = malos.map(({ sensor, lado, valor }) => `${PROBLEMAS[sensor][lado][0]} (${redondear(valor)}${UNIDADES[sensor]})`)
    frases.push(`En ${nombre}, ${unir(detalle)}.`)
    frases.push(`${mayuscula(unir(malos.map(({ sensor, lado }) => PROBLEMAS[sensor][lado][1])))}.`)
  }

  const conHumedad = conValor(lecturas, 'humedad')
  const corte = new Date(ultima.fecha).getTime() - 3 * HORA
  const antes = conHumedad.filter((l) => new Date(l.fecha).getTime() < corte)
  const despues = conHumedad.filter((l) => new Date(l.fecha).getTime() >= corte)
  if (antes.length && despues.length && !malos.some((m) => m.sensor === 'humedad')) {
    const cambio = promedio(despues.map((l) => l.humedad)) - promedio(antes.map((l) => l.humedad))
    if (cambio <= -5) frases.push('El aire se ha ido secando en las últimas horas, así que conviene vigilarlo.')
  }
  return frases.join(' ')
}

function deLaSemana(nombre, lecturas, rangos) {
  const problemas = []
  for (const sensor of SENSORES) {
    if (sensor === 'luz' || sensor === 'uv' || !rangos[sensor]) continue
    const datos = conValor(lecturas, sensor)
    if (!datos.length) continue
    for (const lado of ['baja', 'alta']) {
      const parte = datos.filter((l) => fueraDeRango(sensor, l[sensor], rangos[sensor]) === lado).length / datos.length
      if (parte >= 0.15) problemas.push({ sensor, lado, parte })
    }
  }
  const dias = new Set(lecturas.map((l) => new Date(l.fecha).toISOString().slice(0, 10))).size
  const cuanto = dias >= 6 ? 'Esta semana' : `Con ${dias === 1 ? 'un día' : `${dias} días`} de lecturas`
  if (!problemas.length) return `${cuanto}, ${nombre} se mantuvo casi siempre dentro de sus rangos. Sigue igual con sus cuidados.`
  problemas.sort((a, b) => b.parte - a.parte)
  const principales = problemas.slice(0, 2)
  const detalle = principales.map(({ sensor, lado, parte }) => `${PROBLEMAS[sensor][lado][0]} el ${Math.round(parte * 100)} % del tiempo`)
  const consejo = principales.map(({ sensor, lado }) => PROBLEMAS[sensor][lado][1].replace(' hoy', ''))
  return `${cuanto}, en ${nombre} ${unir(detalle)}. Para mejorar: ${unir(consejo)}.`
}

export function recomendacionDe({ nombre, lecturas, rangos, periodo, ahora = new Date() }) {
  if (!lecturas.length) {
    return periodo === 'semana'
      ? 'Todavía no hay lecturas de esta semana.'
      : 'Todavía no hay lecturas de las últimas 24 horas. Revisa que la central esté conectada.'
  }
  if (periodo === 'semana') return deLaSemana(nombre, lecturas, rangos)
  const texto = deHoy(nombre, lecturas, rangos)
  const atrasada = ahora - new Date(lecturas.at(-1).fecha) > SIN_LECTURAS
  return atrasada ? `La central no envía datos hace un rato. Esto es de su última lectura. ${texto}` : texto
}
