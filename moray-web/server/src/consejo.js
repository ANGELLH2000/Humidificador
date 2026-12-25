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

function sobreLaPlanta(ficha) {
  if (!ficha) return ''
  const descripcion = ficha.descripcion || `Le conviene ${ficha.luz.toLowerCase()}.`
  const riego = ficha.riego === 1 ? 'cada día' : `cada ${ficha.riego} días`
  return `Sobre ${ficha.nombre}: ${descripcion} Se riega ${riego}.`
}

function deHoy(nombre, lecturas, rangos, ficha) {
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
    for (const { sensor } of malos) {
      const { min, max } = rangos[sensor]
      frases.push(`Para ${ARTICULOS[sensor]}, lo ideal es de ${min} a ${max}${UNIDADES[sensor]}.`)
    }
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
  if (malos.length && buenos.length) {
    frases.push(`${mayuscula(unir(buenos.map((sensor) => ARTICULOS[sensor])))} ${buenos.length > 1 ? 'están' : 'está'} dentro de su rango.`)
  }
  const planta = [sobreLaPlanta(ficha)]
  if (!malos.length) planta.push('Hoy no hace falta cambiar nada: deja la maceta donde está y sigue con su riego.')
  const agua = ultima.agua
  if (Number.isFinite(agua) && rangos.agua && agua >= rangos.agua.min && agua - rangos.agua.min <= 15) {
    planta.push(`Al depósito le queda poco margen sobre el mínimo de ${rangos.agua.min} %, así que conviene rellenarlo pronto.`)
  }
  return [frases.join(' '), planta.filter(Boolean).join(' '), resumenDelDia(lecturas, rangos)].filter(Boolean).join('\n\n')
}

function resumenDelDia(lecturas, rangos) {
  const tramos = []
  const fuera = []
  for (const sensor of ['temperatura', 'humedad', 'suelo']) {
    const valores = conValor(lecturas, sensor).map((lectura) => lectura[sensor])
    if (valores.length < 2) continue
    tramos.push(`${ARTICULOS[sensor]} entre ${redondear(Math.min(...valores))} y ${redondear(Math.max(...valores))}${UNIDADES[sensor]}`)
    const parte = Math.round(100 * valores.filter((valor) => fueraDeRango(sensor, valor, rangos[sensor])).length / valores.length)
    if (parte >= 5) fuera.push(`${ARTICULOS[sensor]} el ${parte} % del tiempo`)
  }
  if (!tramos.length) return ''
  const salida = fuera.length ? `Se salió de su rango ${unir(fuera)}.` : 'Todo se mantuvo en su rango.'
  return `En las últimas 24 horas se midió ${unir(tramos)}. ${salida}`
}

const diaDe = (fecha) => new Date(fecha).toLocaleDateString('es-PE', { weekday: 'long', day: 'numeric', timeZone: 'America/Lima' })

const deDia = (fecha) => {
  const hora = Number(new Date(fecha).toLocaleTimeString('en-GB', { hour: '2-digit', hourCycle: 'h23', timeZone: 'America/Lima' }).slice(0, 2))
  return hora >= 7 && hora < 17
}

export function resumenSemana(lecturas, rangos) {
  return SENSORES.flatMap((clave) => {
    const soloDia = clave === 'luz' || clave === 'uv'
    const datos = soloDia ? conValor(lecturas, clave).filter((lectura) => deDia(lectura.fecha)) : conValor(lecturas, clave)
    const valores = datos.map((lectura) => lectura[clave])
    const rango = rangos[clave]
    if (!valores.length || !rango) return []
    const fuera = valores.filter((valor) => fueraDeRango(clave, valor, rango)).length / valores.length
    return [{ clave, min: redondear(Math.min(...valores)), max: redondear(Math.max(...valores)), promedio: redondear(promedio(valores)), bien: Math.round(100 * (1 - fuera)), soloDia }]
  })
}

function problemasDe(lecturas, rangos) {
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
  return problemas.sort((a, b) => b.parte - a.parte)
}

function diaPorDia(lecturas, rangos) {
  const dias = new Map()
  for (const lectura of lecturas) {
    const dia = diaDe(lectura.fecha)
    if (!dias.has(dia)) dias.set(dia, [])
    dias.get(dia).push(lectura)
  }
  return [...dias].map(([dia, datos]) => {
    const detalle = problemasDe(datos, rangos).map(({ sensor, lado, parte }) => `${PROBLEMAS[sensor][lado][0]} el ${Math.round(parte * 100)} % del tiempo`)
    return `${mayuscula(dia.replace(',', ''))}: ${detalle.length ? unir(detalle) : 'casi todo en su rango'}.`
  }).join('\n')
}

function recargasDe(lecturas) {
  const agua = conValor(lecturas, 'agua')
  if (!agua.length) return ''
  const veces = agua.filter((lectura, i) => i && lectura.agua - agua[i - 1].agua > SALTO_RECARGA).length
  if (!veces) return `El depósito no se rellenó y terminó en ${redondear(agua.at(-1).agua)} %.`
  return `El depósito se rellenó ${veces === 1 ? 'una vez' : `${veces} veces`} y terminó en ${redondear(agua.at(-1).agua)} %.`
}

function deLaSemana(nombre, lecturas, rangos, ficha) {
  const problemas = problemasDe(lecturas, rangos)
  const dias = new Set(lecturas.map((l) => diaDe(l.fecha))).size
  const cuanto = dias >= 6 ? 'Esta semana' : `Con ${dias === 1 ? 'un día' : `${dias} días`} de lecturas`
  const principales = problemas.slice(0, 2)
  const general = principales.length
    ? `${cuanto}, en ${nombre} ${unir(principales.map(({ sensor, lado, parte }) => `${PROBLEMAS[sensor][lado][0]} el ${Math.round(parte * 100)} % del tiempo`))}. Para mejorar: ${unir(principales.map(({ sensor, lado }) => PROBLEMAS[sensor][lado][1].replace(' hoy', '')))}.`
    : `${cuanto}, ${nombre} se mantuvo casi siempre dentro de sus rangos. Sigue igual con sus cuidados.`
  return [general, sobreLaPlanta(ficha), recargasDe(lecturas), diaPorDia(lecturas, rangos)].filter(Boolean).join('\n\n')
}

export function recomendacionDe({ nombre, lecturas, rangos, periodo, ficha, ahora = new Date() }) {
  if (!lecturas.length) {
    return periodo === 'semana'
      ? 'Todavía no hay lecturas de esta semana.'
      : 'Todavía no hay lecturas de las últimas 24 horas. Revisa que la central esté conectada.'
  }
  if (periodo === 'semana') return deLaSemana(nombre, lecturas, rangos, ficha)
  const texto = deHoy(nombre, lecturas, rangos, ficha)
  const atrasada = ahora - new Date(lecturas.at(-1).fecha) > SIN_LECTURAS
  return atrasada ? `La central no envía datos hace un rato. Esto es de su última lectura. ${texto}` : texto
}
