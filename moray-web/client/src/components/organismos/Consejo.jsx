import { useEffect, useState } from 'react'
import { obtenerConsejo } from '../../services/api'
import styles from './Consejo.module.css'

const PERIODOS = [
  { id: 'hoy', texto: 'Hoy' },
  { id: 'semana', texto: 'Semana' },
]

function cuandoLlega(fecha) {
  const valor = new Date(fecha)
  const hoy = new Date()
  const manana = new Date(hoy.getTime() + 86400000)
  const hora = valor.toLocaleTimeString('es-PE', { hour: 'numeric', minute: '2-digit' })
  if (valor.toDateString() === hoy.toDateString()) return `hoy hacia las ${hora}`
  if (valor.toDateString() === manana.toDateString()) return `mañana hacia las ${hora}`
  return `el ${valor.toLocaleDateString('es-PE', { weekday: 'long', day: 'numeric', month: 'long' })} hacia las ${hora}`
}

function fraseDe({ estado, limite, actual, llegada }) {
  if (estado === 'baja') {
    const cuando = cuandoLlega(llegada)
    return <>El depósito llegaría al <strong>{limite} %</strong> <strong>{cuando}</strong>{cuando.endsWith('.') ? '' : '.'}</>
  }
  if (estado === 'en-limite') return <>El depósito está en <strong>{actual} %</strong>, en su límite de {limite} %. Rellénalo.</>
  if (estado === 'estable') return <>El depósito está en <strong>{actual} %</strong> y no baja de forma que se note.</>
  if (estado === 'sin-lecturas') return <>No hay lecturas recientes del depósito para pronosticar.</>
  return <>Todavía no hay suficientes lecturas para pronosticar. El depósito está en <strong>{actual} %</strong>.</>
}

const MEDIDAS = [
  { clave: 'temperatura', texto: 'Temperatura', unidad: ' °C' },
  { clave: 'humedad', texto: 'Humedad del aire', unidad: ' %' },
  { clave: 'suelo', texto: 'Suelo', unidad: ' %' },
  { clave: 'agua', texto: 'Depósito', unidad: ' %' },
  { clave: 'luz', texto: 'Luz', unidad: ' lux' },
  { clave: 'uv', texto: 'Índice UV', unidad: '' },
  { clave: 'ph', texto: 'pH', unidad: '' },
]

function Medidas({ lectura, rangos }) {
  const filas = MEDIDAS.filter(({ clave }) => Number.isFinite(lectura?.[clave]) && rangos?.[clave])
  if (!filas.length) return null
  return (
    <ul className={styles.medidas}>
      {filas.map(({ clave, texto, unidad }) => {
        const valor = lectura[clave]
        const { min, max } = rangos[clave]
        const estado = valor < min ? 'Bajo' : valor > max ? 'Alto' : 'Bien'
        return (
          <li key={clave}>
            <span>{texto}<small>Ideal de {min} a {max}{unidad}</small></span>
            <strong>{valor}{unidad}</strong>
            <em className={estado === 'Bien' ? styles.bien : styles.mal}>{estado}</em>
          </li>
        )
      })}
    </ul>
  )
}

function Semana({ resumen }) {
  const filas = MEDIDAS.flatMap((medida) => {
    const dato = resumen?.find((item) => item.clave === medida.clave)
    return dato ? [{ ...medida, ...dato }] : []
  })
  if (!filas.length) return null
  return (
    <ul className={styles.medidas}>
      {filas.map(({ clave, texto, unidad, min, max, promedio, bien, soloDia }) => (
        <li key={clave}>
          <span>{texto}<small>Promedio {promedio}{unidad}{soloDia ? ', de 7 a. m. a 5 p. m.' : ''}</small></span>
          <strong>{min} a {max}{unidad}</strong>
          <em className={bien >= 85 ? styles.bien : styles.mal}>{bien} % bien</em>
        </li>
      ))}
    </ul>
  )
}

function Trazo({ puntos, limite, actual, llegada }) {
  const inicio = new Date(puntos[0].fecha).getTime()
  const ultimo = new Date(puntos.at(-1).fecha).getTime()
  const fin = llegada ? new Date(llegada).getTime() : ultimo
  const valores = [limite, ...puntos.map((punto) => punto.valor)]
  const bajo = Math.min(...valores) - 5
  const alto = Math.max(...valores) + 8
  const x = (tiempo) => 8 + ((tiempo - inicio) / (fin - inicio || 1)) * 384
  const y = (valor) => 8 + ((alto - valor) / (alto - bajo)) * 100
  return (
    <svg className={styles.trazo} viewBox="0 0 400 130" role="img" aria-label="Nivel del depósito medido y esperado">
      <line x1="8" x2="392" y1={y(limite)} y2={y(limite)} className={styles.limite} />
      <polyline points={puntos.map((punto) => `${x(new Date(punto.fecha).getTime())},${y(punto.valor)}`).join(' ')} className={styles.medido} />
      {llegada && <line x1={x(ultimo)} y1={y(actual)} x2={x(fin)} y2={y(limite)} className={styles.esperado} />}
      <circle cx={x(ultimo)} cy={y(actual)} r="5" className={styles.punto} />
      <text x={Math.min(340, Math.max(40, x(ultimo)))} y={y(actual) - 10} textAnchor="middle">ahora {actual} %</text>
      <text x="392" y={y(limite) + 16} textAnchor="end">límite {limite} %</text>
    </svg>
  )
}

export default function Consejo({ centralId, maceta, token, version, lectura, rangos }) {
  const [periodo, setPeriodo] = useState('hoy')
  const [respuestas, setRespuestas] = useState({})
  const [fallo, setFallo] = useState(false)

  useEffect(() => {
    let vigente = true
    setFallo(false)
    const cargar = () => obtenerConsejo(centralId, maceta, periodo, token).then((respuesta) => {
      if (!vigente) return
      if (respuesta.ok) {
        setRespuestas((actuales) => ({ ...actuales, [periodo]: { ...respuesta, centralId, maceta } }))
      }
      setFallo(!respuesta.ok)
    })
    cargar()
    const intervalo = setInterval(cargar, 300000)
    return () => {
      vigente = false
      clearInterval(intervalo)
    }
  }, [centralId, maceta, periodo, token, version])

  const propia = (dato) => (dato?.centralId === centralId && dato?.maceta === maceta ? dato : null)
  const actual = propia(respuestas[periodo])
  const pronostico = propia(respuestas.hoy)?.pronostico

  return (
    <div className={`${styles.consejo} ${pronostico ? styles.doble : ''}`}>
      <section className={styles.tarjeta}>
        <header className={styles.cabecera}>
          <h2>Recomendación</h2>
          <div className={styles.periodos} role="group" aria-label="Periodo de la recomendación">
            {PERIODOS.map((opcion) => (
              <button type="button" key={opcion.id} className={periodo === opcion.id ? styles.activo : ''} aria-pressed={periodo === opcion.id} onClick={() => setPeriodo(opcion.id)}>
                {opcion.texto}
              </button>
            ))}
          </div>
        </header>
        <p className={`${styles.texto} ${styles.principal}`} aria-live="polite">
          {actual ? actual.recomendacion.texto : fallo ? 'No se pudo preparar la recomendación.' : 'Preparando la recomendación...'}
        </p>
        {actual && (
          <p className={`${styles.nota} ${styles.pie}`}>
            {actual.recomendacion.conIA ? 'Escrita con IA a partir de tus lecturas.' : 'Calculada a partir de tus lecturas.'} Los riegos los siguen decidiendo tus reglas.
            {periodo === 'hoy' && ' Si pasan 30 minutos sin lecturas, el pronóstico se detiene y la recomendación avisa que usa la última.'}
          </p>
        )}
      </section>
      <div className={styles.lado}>
        {pronostico && (
          <section className={styles.tarjeta}>
            <header className={styles.cabecera}><h2>Pronóstico</h2></header>
            <p className={styles.texto}>{fraseDe(pronostico)}</p>
            {pronostico.puntos.length > 1 && <Trazo {...pronostico} />}
            {pronostico.puntos.length > 1 && <p className={styles.nota}>{pronostico.llegada ? 'Línea entera: lo medido. Punteada: lo que se espera.' : 'Línea entera: lo medido.'}</p>}
          </section>
        )}
        <section className={styles.tarjeta}>
          <header className={styles.cabecera}><h2>{periodo === 'hoy' ? 'Cómo está ahora' : 'En la semana'}</h2></header>
          {periodo === 'hoy' ? <Medidas lectura={lectura} rangos={rangos} /> : <Semana resumen={actual?.recomendacion.semana} />}
        </section>
      </div>
    </div>
  )
}
