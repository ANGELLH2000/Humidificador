import { useEffect, useState } from 'react'
import { Boton, IconoCentral } from '../atomos'
import { listarCentralesNuevas, asignarCentral, generarCodigo } from '../../services/api'
import Ventana from './Ventana'
import styles from './FormularioCentral.module.css'

export default function FormularioCentral({ ambientes = [], token, onClose, onAgregarAmbiente, onAsignada, ambienteInicialId }) {
  const [ambienteId, setAmbienteId] = useState(ambienteInicialId ?? ambientes[0]?.id ?? '')
  const [centrales, setCentrales] = useState([])
  const [centralId, setCentralId] = useState('')
  const [cargando, setCargando] = useState(true)
  const [guardando, setGuardando] = useState(false)
  const [error, setError] = useState('')
  const [emparejamiento, setEmparejamiento] = useState(null)
  const [generando, setGenerando] = useState(false)

  useEffect(() => {
    let vigente = true
    listarCentralesNuevas(token).then((respuesta) => {
      if (!vigente) return
      if (respuesta.ok) {
        setCentrales(respuesta.centrales ?? [])
        setCentralId(respuesta.centrales?.[0]?.id ?? '')
      } else setError(respuesta.mensaje || 'No se pudo buscar la central.')
      setCargando(false)
    })
    return () => { vigente = false }
  }, [token])

  useEffect(() => {
    if (!emparejamiento) return
    let vigente = true
    const consulta = setInterval(async () => {
      const respuesta = await listarCentralesNuevas(token)
      if (!vigente || !respuesta.ok) return
      const lista = respuesta.centrales ?? []
      const nueva = lista.find((opcion) => !emparejamiento.previas.includes(opcion.id))
      if (!nueva) return
      setCentrales(lista)
      setCentralId(nueva.id)
      setEmparejamiento(null)
    }, 4000)
    const vence = setTimeout(() => setEmparejamiento(null), 10 * 60 * 1000)
    return () => {
      vigente = false
      clearInterval(consulta)
      clearTimeout(vence)
    }
  }, [emparejamiento, token])

  async function pedirCodigo() {
    setError('')
    setGenerando(true)
    const respuesta = await generarCodigo(token)
    setGenerando(false)
    if (!respuesta.ok) {
      setError(respuesta.mensaje || 'No se pudo generar el código.')
      return
    }
    setEmparejamiento({ codigo: respuesta.codigo, previas: centrales.map((opcion) => opcion.id) })
  }

  const central = centrales.find((opcion) => opcion.id === centralId)
  const ambienteElegido = ambientes.find((ambiente) => ambiente.id === ambienteId)
  const puedeAgregar = Boolean(central && ambienteElegido && !cargando && !guardando)
  const etiquetaAgregar = ambienteElegido ? `Agregar a ${ambienteElegido.nombre}` : ''
  const textoBoton = etiquetaAgregar && etiquetaAgregar.length <= 20 ? etiquetaAgregar : 'Agregar central'

  async function confirmar(evento) {
    evento.preventDefault()
    if (!puedeAgregar) return
    setError('')
    setGuardando(true)
    const respuesta = await asignarCentral(central.id, ambienteElegido.id, token)
    setGuardando(false)
    if (!respuesta.ok) {
      setError(respuesta.mensaje || 'No se pudo agregar la central.')
      return
    }
    onAsignada?.({ ...central, ambienteId: ambienteElegido.id }, ambienteElegido.id)
    onClose?.()
  }

  return (
    <Ventana titulo="Agregar una central" texto="Cada central indica cuántas macetas acepta." onClose={onClose}>
      <form onSubmit={confirmar}>
        <div className={styles.pasos}>
          <section className={styles.paso}>
            <span className={styles.numero}>1</span>
            <div className={styles.detalle}>
              <h3 className={styles.tituloPaso}>¿En qué ambiente va?</h3>
              <div className={styles.ambientes} role="radiogroup" aria-label="Elegir ambiente">
                {ambientes.map((ambiente) => {
                  const cantidad = ambiente.centrales?.length ?? 0
                  return (
                    <label className={styles.opcion} key={ambiente.id ?? ambiente.nombre}>
                      <input type="radio" name="ambienteCentral" value={ambiente.id ?? ambiente.nombre}
                        checked={ambienteId === (ambiente.id ?? ambiente.nombre)}
                        onChange={() => setAmbienteId(ambiente.id ?? ambiente.nombre)} />
                      <span>{ambiente.nombre} · {cantidad} {cantidad === 1 ? 'central' : 'centrales'}</span>
                    </label>
                  )
                })}
                <button className={styles.nuevoAmbiente} type="button" onClick={onAgregarAmbiente}>+ Ambiente nuevo</button>
              </div>
            </div>
          </section>

          <section className={styles.paso}>
            <span className={styles.numero}>2</span>
            <div className={styles.detalle}>
              <h3 className={styles.tituloPaso}>Conecta la central nueva</h3>
              <p className={styles.ayuda}>Enchúfala, genera un código y envíaselo a la central.</p>
              <div className={styles.emparejar}>
                {emparejamiento && (
                  <p className={styles.codigo} role="status">
                    <strong>{emparejamiento.codigo}</strong>
                    <span>Vence en 10 minutos. Esperando la central…</span>
                  </p>
                )}
                <Boton variante="secundario" onClick={pedirCodigo} disabled={generando || cargando}>
                  {generando ? 'Generando…' : 'Generar código'}
                </Boton>
              </div>
              {centrales.length === 0 ? (
                <div className={styles.centralEncontrada}>
                  <span className={styles.iconoCentral}><IconoCentral /></span>
                  <span className={styles.infoCentral}>
                    <strong>{cargando ? 'Buscando central…' : 'No se encontró ninguna central'}</strong>
                    <span>Genera un código para conectarla.</span>
                  </span>
                </div>
              ) : (
                <div className={styles.centrales} role="radiogroup" aria-label="Elegir central">
                  {centrales.map((opcion) => (
                    <label className={`${styles.centralEncontrada} ${styles.centralOpcion}`} key={opcion.id}>
                      <input type="radio" name="centralNueva" value={opcion.id}
                        checked={centralId === opcion.id} onChange={() => setCentralId(opcion.id)} />
                      <span className={styles.iconoCentral}><IconoCentral /></span>
                      <span className={styles.infoCentral}>
                        <strong>{opcion.nombre}</strong>
                        <span>Lista para unirse a {ambienteElegido?.nombre ?? 'un ambiente'}</span>
                      </span>
                      <span className={styles.estado}>Conectada</span>
                    </label>
                  ))}
                </div>
              )}
            </div>
          </section>
        </div>

        {error && <p className={styles.error} role="alert">{error}</p>}

        <footer className={styles.acciones}>
          <div><Boton variante="secundario" type="button" onClick={onClose}>Cancelar</Boton></div>
          <div><Boton type="submit" disabled={!puedeAgregar}>{guardando ? 'Guardando…' : textoBoton}</Boton></div>
        </footer>
      </form>
    </Ventana>
  )
}
