import { useEffect, useState } from 'react'
import { Boton, IconoMaceta } from '../components/atomos'
import { PlantillaPanel } from '../components/plantillas'
import { FormularioCuidados } from '../components/organismos'
import { guardarCuidados, listarLecturasMaceta, listarTodasLasLecturas, obtenerCuidados } from '../services/api'
import { adicionalesDe, SENSORES, valoresDe } from '../components/moleculas/sensores'
import styles from './DetalleMaceta.module.css'
import { agrupar, trazarCurva } from './curva'
import useTransicion from './useTransicion'
import { descargarCsv } from './exportar'

const ANCHO = 640
const ALTO = 260
const IZQUIERDA = 68
const DERECHA = 620
const ARRIBA = 26
const ABAJO = 206

function fechaValida(fecha) {
  const valor = new Date(fecha)
  return fecha && !Number.isNaN(valor.getTime()) ? valor : null
}

function horaLocal(fecha, segundos = false) {
  const valor = fechaValida(fecha)
  return valor ? valor.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit', ...(segundos ? { second: '2-digit' } : {}) }) : '—'
}

function GraficaSensor({ clave, lecturas, rango, puntoActivo, alElegirPunto }) {
  const sensor = SENSORES[clave]
  const puntos = agrupar(lecturas.flatMap((lectura, indice) => {
    const valor = valoresDe(lectura).find((medicion) => medicion.clave === clave)
    return valor ? [{ valor: valor.valor, fecha: lectura.fecha, indice }] : []
  }))

  const valores = [...puntos.map((punto) => punto.valor), ...(rango ? [rango.min, rango.max] : [])]
  const minimo = Math.min(...valores)
  const maximo = Math.max(...valores)
  const margen = maximo === minimo ? Math.max(Math.abs(maximo) * 0.1, 1) : (maximo - minimo) * 0.12
  const bajo = minimo - margen
  const alto = maximo + margen
  const posiciones = puntos.map((punto, indice) => {
    const x = puntos.length === 1
      ? (IZQUIERDA + DERECHA) / 2
      : IZQUIERDA + (indice / (puntos.length - 1)) * (DERECHA - IZQUIERDA)
    const y = ABAJO - ((punto.valor - bajo) / (alto - bajo)) * (ABAJO - ARRIBA)
    return { ...punto, x, y }
  })
  const animadas = useTransicion(posiciones)
  if (!puntos.length) return null
  const pocos = posiciones.length <= 30
  const alturaDe = (valor) => ABAJO - ((valor - bajo) / (alto - bajo)) * (ABAJO - ARRIBA)
  const divisiones = [0, 0.5, 1].map((fraccion) => ({
    y: ABAJO - fraccion * (ABAJO - ARRIBA),
    valor: bajo + fraccion * (alto - bajo),
  }))
  const marcas = [...new Set([0, Math.floor((puntos.length - 1) / 2), puntos.length - 1])]
  const activo = puntoActivo?.clave === clave ? animadas.find((punto) => punto.indice === puntoActivo.indice) : null
  const textoActivo = activo ? `${sensor.etiqueta}: ${activo.valor}${sensor.unidad} · ${horaLocal(activo.fecha)}${activo.promedio ? ' (promedio)' : ''}` : ''
  const anchoTooltip = Math.min(350, Math.max(150, textoActivo.length * 6 + 18))
  const xTooltip = activo ? Math.max(IZQUIERDA + anchoTooltip / 2, Math.min(DERECHA - anchoTooltip / 2, activo.x)) : 0
  const yTooltip = activo ? Math.max(ARRIBA + 32, activo.y - 12) : 0

  return (
    <article className={styles.grafica}>
      <h2>{sensor.etiqueta}</h2>
      {rango && <p className={styles.rangoTexto}>Franja verde: rango ideal, {rango.min} a {rango.max}{sensor.unidad}</p>}
      <div className={styles.areaGrafica}>
        <svg className={styles.svg} viewBox={`0 0 ${ANCHO} ${ALTO}`} role="group" aria-label={`Gráfica de ${sensor.etiqueta}`}>
          {rango && (
            <rect x={IZQUIERDA} width={DERECHA - IZQUIERDA} y={alturaDe(rango.max)} height={alturaDe(rango.min) - alturaDe(rango.max)} className={styles.franja} />
          )}
          {divisiones.map((division, indice) => (
            <g key={indice}>
              <line x1={IZQUIERDA} x2={DERECHA} y1={division.y} y2={division.y} className={styles.rejilla} />
              <text x={IZQUIERDA - 10} y={division.y + 4} textAnchor="end" className={styles.etiquetaEje}>{Number(division.valor.toFixed(1))}</text>
            </g>
          ))}
          <text x="16" y={(ARRIBA + ABAJO) / 2} textAnchor="middle" className={styles.tituloEje} transform={`rotate(-90 16 ${(ARRIBA + ABAJO) / 2})`}>
            {sensor.etiqueta}{sensor.unidad ? ` (${sensor.unidad.trim()})` : ''}
          </text>
          <line x1={IZQUIERDA} x2={DERECHA} y1={ABAJO} y2={ABAJO} className={styles.eje} />
          {marcas.map((indice) => {
            const punto = posiciones[indice]
            return <text key={indice} x={punto.x} y={ALTO - 12} textAnchor="middle" className={styles.etiquetaEje}>{horaLocal(punto.fecha)}</text>
          })}
          {posiciones.length > 1 && <path d={trazarCurva(animadas)} pathLength="1" className={styles.linea} />}
          {activo && (
            <g className={styles.tooltip} transform={`translate(${xTooltip} ${yTooltip})`} pointerEvents="none">
              <rect x={-anchoTooltip / 2} y="-29" width={anchoTooltip} height="24" rx="6" />
              <text x="0" y="-13" textAnchor="middle">{textoActivo}</text>
            </g>
          )}
          {animadas.map((punto) => (
            <g key={punto.indice}>
              <circle
                cx={punto.x}
                cy={punto.y}
                r="14"
                className={styles.hitBox}
                tabIndex="0"
                aria-label={`${sensor.etiqueta}: ${punto.valor}${sensor.unidad} a las ${horaLocal(punto.fecha)}`}
                onPointerEnter={(evento) => evento.pointerType === 'mouse' && alElegirPunto({ clave, indice: punto.indice })}
                onPointerLeave={(evento) => evento.pointerType === 'mouse' && alElegirPunto(null)}
                onPointerDown={() => alElegirPunto({ clave, indice: punto.indice })}
                onFocus={() => alElegirPunto({ clave, indice: punto.indice })}
                onBlur={() => alElegirPunto(null)}
              >
                <title>{`${sensor.etiqueta}: ${punto.valor}${sensor.unidad} · ${horaLocal(punto.fecha)}`}</title>
              </circle>
              {(pocos || activo?.indice === punto.indice) && (
                <circle cx={punto.x} cy={punto.y} r={activo?.indice === punto.indice ? 7 : 5} className={styles.punto} pointerEvents="none" />
              )}
            </g>
          ))}
        </svg>
      </div>
    </article>
  )
}

export default function DetalleMaceta({ ambiente, central, maceta, token, menuOpciones, onMenu, alto, onVolverAmbientes, onVolverCentral }) {
  const [lecturas, setLecturas] = useState([])
  const [cargando, setCargando] = useState(Boolean(central?.id))
  const [error, setError] = useState('')
  const [puntoActivo, setPuntoActivo] = useState(null)

  useEffect(() => {
    let vigente = true
    if (!central?.id) {
      setLecturas(Array.isArray(maceta.lecturas) ? maceta.lecturas : [])
      setCargando(false)
      setError('')
      return () => { vigente = false }
    }
    if (!token) {
      setError('No se encontró una sesión válida. Vuelve a ingresar.')
      setCargando(false)
      return () => { vigente = false }
    }

    setCargando(true)
    setError('')
    let primera = true
    const cargar = () => listarLecturasMaceta(central.id, maceta.nombre, token).then((respuesta) => {
      if (!vigente) return
      if (respuesta.ok) {
        setLecturas(respuesta.lecturas ?? [])
        setError('')
      } else if (primera) {
        setError(respuesta.mensaje || 'No se pudieron cargar las mediciones.')
      }
      primera = false
      setCargando(false)
    })
    cargar()
    const intervalo = setInterval(cargar, 15000)
    return () => {
      vigente = false
      clearInterval(intervalo)
    }
  }, [central?.id, maceta.id, maceta.nombre, token])

  const [cuidados, setCuidados] = useState(null)
  const [ventanaCuidados, setVentanaCuidados] = useState(false)
  const [errorCuidados, setErrorCuidados] = useState('')

  useEffect(() => {
    let vigente = true
    setCuidados(null)
    if (!central?.id || !token) return () => { vigente = false }
    obtenerCuidados(central.id, maceta.nombre, token).then((respuesta) => {
      if (vigente && respuesta.ok) setCuidados(respuesta)
    })
    return () => { vigente = false }
  }, [central?.id, maceta.nombre, token])

  async function abrirCuidados() {
    setErrorCuidados('')
    const respuesta = await obtenerCuidados(central.id, maceta.nombre, token)
    if (respuesta.ok) {
      setCuidados(respuesta)
      setVentanaCuidados(true)
    } else {
      setErrorCuidados(respuesta.mensaje || 'No se pudieron cargar los cuidados.')
    }
  }

  async function guardarNuevosCuidados(datos) {
    const respuesta = await guardarCuidados(central.id, maceta.nombre, datos, token)
    if (respuesta.ok) setCuidados(respuesta)
    return respuesta
  }

  const [descargando, setDescargando] = useState(false)
  const [errorDescarga, setErrorDescarga] = useState('')

  async function descargar() {
    setDescargando(true)
    setErrorDescarga('')
    const respuesta = central?.id ? await listarTodasLasLecturas(central.id, maceta.nombre, token) : { ok: true, lecturas }
    setDescargando(false)
    if (respuesta.ok) {
      descargarCsv(maceta.nombre, respuesta.lecturas ?? [])
    } else {
      setErrorDescarga(respuesta.mensaje || 'No se pudieron descargar los datos.')
    }
  }

  const ultima = lecturas.at(-1)
  const mediciones = ultima ? valoresDe(ultima) : []
  const adicionales = ultima ? adicionalesDe(ultima) : 0
  const sensores = [...new Set(lecturas.flatMap((lectura) => valoresDe(lectura).map((valor) => valor.clave)))]

  return (
    <PlantillaPanel menuActivo="ambientes" menuOpciones={menuOpciones} onMenu={onMenu} alto={alto}>
      <section className={styles.detalle}>
        <nav className={styles.ruta} aria-label="Ruta">
          <button type="button" onClick={onVolverAmbientes}>Ambientes</button>
          <span aria-hidden="true">›</span>
          <button type="button" onClick={onVolverAmbientes}>{ambiente}</button>
          <span aria-hidden="true">›</span>
          <button type="button" onClick={onVolverCentral}>{central.nombre}</button>
          <span aria-hidden="true">›</span>
          <strong>{maceta.nombre}</strong>
        </nav>

        <header className={styles.cabecera}>
          <div className={styles.icono}><IconoMaceta planta={maceta.planta || 'generica'} tamano={56} /></div>
          <div className={styles.encabezadoTexto}>
            <h1>{maceta.nombre}</h1>
            <p>{cargando ? 'Cargando mediciones...' : ultima ? `Última medición: ${horaLocal(ultima.fecha)}` : error ? 'Mediciones no disponibles' : 'Sin mediciones todavía'}</p>
            {errorDescarga && <p className={styles.errorDescarga} role="alert">{errorDescarga}</p>}
            {errorCuidados && <p className={styles.errorDescarga} role="alert">{errorCuidados}</p>}
          </div>
          {(central?.id || lecturas.length > 0) && (
            <div className={styles.descarga}>
              {central?.id && <Boton variante="secundario" onClick={abrirCuidados}>Cuidados</Boton>}
              {lecturas.length > 0 && <Boton variante="secundario" onClick={descargar} disabled={descargando}>{descargando ? 'Preparando…' : 'Descargar datos'}</Boton>}
            </div>
          )}
        </header>

        {cargando ? (
          <p className={styles.estadoCarga} role="status" aria-busy="true">Cargando mediciones...</p>
        ) : error ? (
          <p className={styles.estadoError} role="alert">{error}</p>
        ) : lecturas.length === 0 ? (
          <p className={styles.sinMediciones}>Sin mediciones todavía</p>
        ) : (
          <>
            <section className={styles.actuales} aria-label="Mediciones actuales">
              {mediciones.map((medicion) => (
                <article className={styles.medicionActual} key={medicion.clave}>
                  <span>{medicion.etiqueta}</span>
                  <strong>{medicion.texto}</strong>
                </article>
              ))}
              {adicionales > 0 && <p className={styles.adicionales}>{adicionales === 1 ? '1 dato adicional no se muestra' : `${adicionales} datos adicionales no se muestran`}</p>}
            </section>
            <section className={styles.graficas} aria-label="Historial de mediciones">
              {sensores.map((clave) => (
                <GraficaSensor key={clave} clave={clave} lecturas={lecturas} rango={cuidados?.rangos?.[clave]} puntoActivo={puntoActivo} alElegirPunto={setPuntoActivo} />
              ))}
            </section>
          </>
        )}
      </section>
      {ventanaCuidados && cuidados && (
        <FormularioCuidados maceta={maceta} cuidados={cuidados} onClose={() => setVentanaCuidados(false)} onGuardar={guardarNuevosCuidados} />
      )}
    </PlantillaPanel>
  )
}
