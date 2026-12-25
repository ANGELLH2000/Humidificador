import { useState } from 'react'
import { Boton, IconoMaceta } from '../components/atomos'
import { normalizar } from '../components/atomos/limites'
import FormularioFicha from '../components/organismos/FormularioFicha'
import { PlantillaPanel } from '../components/plantillas'
import { buscarPorDescripcion } from '../services/buscador'
import styles from './Plantas.module.css'

const FILAS = [
  { sensor: 'temperatura', texto: 'Temperatura', unidad: ' °C' },
  { sensor: 'humedad', texto: 'Humedad del aire', unidad: ' %' },
  { sensor: 'suelo', texto: 'Suelo', unidad: ' %' },
]

const MAS_FILAS = [
  { sensor: 'luz', texto: 'Luz', unidad: ' lux' },
  { sensor: 'uv', texto: 'Índice UV', unidad: '' },
  { sensor: 'ph', texto: 'pH', unidad: '' },
]

function coincide(ficha, palabras) {
  const texto = normalizar(`${ficha.nombre} ${ficha.luz} ${ficha.descripcion}`)
  return palabras.every((palabra) => texto.includes(palabra))
}

function Ficha({ ficha, abierta, onElegir }) {
  const filas = abierta ? [...FILAS, ...MAS_FILAS] : FILAS
  return (
    <li>
      <button type="button" data-animar className={`${styles.ficha} ${abierta ? styles.abierta : ''}`} aria-expanded={abierta} onClick={onElegir}>
        <span className={styles.cabeceraFicha}>
          <IconoMaceta planta={ficha.planta} tamano={36} conFondo />
          <span>
            <strong>{ficha.nombre}</strong>
            <small>{ficha.luz}{ficha.propia ? ' · tuya' : ''}</small>
          </span>
        </span>
        <span className={styles.filas}>
          {filas.filter(({ sensor }) => ficha.rangos[sensor]).map(({ sensor, texto, unidad }) => (
            <span className={styles.fila} key={sensor}>
              <span>{texto}</span>
              <strong>{ficha.rangos[sensor].min} a {ficha.rangos[sensor].max}{unidad}</strong>
            </span>
          ))}
          {abierta && (
            <span className={styles.fila}>
              <span>Riego</span>
              <strong>cada {ficha.riego} días</strong>
            </span>
          )}
        </span>
        {abierta && ficha.descripcion && <span className={styles.descripcion}>{ficha.descripcion}</span>}
      </button>
    </li>
  )
}

export default function Plantas({ fichas = [], cargando = false, error = '', abrirNueva = false, menuOpciones, onMenu, alto, onCrear, onCerrarNueva }) {
  const [busqueda, setBusqueda] = useState('')
  const [elegida, setElegida] = useState('')
  const [hallado, setHallado] = useState(null)
  const [buscando, setBuscando] = useState(false)
  const [errorBusqueda, setErrorBusqueda] = useState('')
  const [nueva, setNueva] = useState(abrirNueva ? { nombre: '' } : null)

  const consulta = busqueda.trim()
  const palabras = normalizar(consulta).split(/\s+/).filter(Boolean)
  const porDescripcion = hallado && hallado.consulta === consulta
  const visibles = porDescripcion
    ? hallado.ids.map((id) => fichas.find((ficha) => ficha.id === id)).filter(Boolean).slice(0, 3)
    : fichas.filter((ficha) => coincide(ficha, palabras))

  async function buscar(evento) {
    evento.preventDefault()
    if (!consulta || !fichas.length || buscando) return
    setBuscando(true)
    setErrorBusqueda('')
    try {
      const ids = await buscarPorDescripcion(consulta, fichas)
      setHallado({ consulta, ids })
    } catch {
      setErrorBusqueda('No se pudo cargar el buscador con IA. Revisa tu conexión y vuelve a intentar.')
    }
    setBuscando(false)
  }

  function cerrarNueva() {
    setNueva(null)
    onCerrarNueva?.()
  }

  const crear = () => setNueva({ nombre: consulta.length <= 20 ? consulta : '' })

  return (
    <>
      <PlantillaPanel menuActivo="plantas" menuOpciones={menuOpciones} onMenu={onMenu} alto={alto} titulo="Plantas" accion={<div><Boton onClick={() => setNueva({ nombre: '' })}>Nueva ficha</Boton></div>}>
        <section className={styles.plantas}>
          <p className={styles.intro}>Fichas de cuidados que Moray usa para sugerir mínimos y máximos.</p>
          <form className={styles.buscador} onSubmit={buscar} role="search">
            <input type="search" value={busqueda} aria-label="Buscar una planta" placeholder="Busca: «planta de sombra que pide humedad»" onChange={(evento) => { setBusqueda(evento.target.value); setErrorBusqueda('') }} />
            <div><Boton type="submit" variante="secundario" disabled={!consulta || buscando}>{buscando ? 'Buscando…' : 'Buscar'}</Boton></div>
          </form>
          {buscando && <p className={styles.estado} role="status">Buscando por descripción con un modelo de Hugging Face. La primera vez descarga cerca de 120 MB.</p>}
          {errorBusqueda && <p className={`${styles.estado} ${styles.error}`} role="alert">{errorBusqueda}</p>}
          {cargando ? (
            <p className={styles.estado} role="status" aria-busy="true">Cargando fichas...</p>
          ) : error ? (
            <p className={`${styles.estado} ${styles.error}`} role="alert">{error}</p>
          ) : (
            <>
              {porDescripcion && <p className={styles.intro}>Lo más parecido a lo que describes:</p>}
              {consulta && (porDescripcion || !visibles.length) && (
                <div className={styles.sinFicha}>
                  <p>{porDescripcion ? '¿No es ninguna de estas?' : 'Nada coincide con esas palabras. Pulsa Buscar para buscar por descripción, o crea su ficha.'}</p>
                  <div><Boton variante="secundario" onClick={crear}>Crear ficha</Boton></div>
                </div>
              )}
              <ul className={styles.lista}>
                {visibles.map((ficha) => (
                  <Ficha key={ficha.id} ficha={ficha} abierta={elegida === ficha.id} onElegir={() => setElegida(elegida === ficha.id ? '' : ficha.id)} />
                ))}
              </ul>
            </>
          )}
        </section>
      </PlantillaPanel>
      {nueva && <FormularioFicha nombreInicial={nueva.nombre} onClose={cerrarNueva} onCrear={onCrear} />}
    </>
  )
}
