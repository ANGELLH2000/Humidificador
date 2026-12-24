import { useEffect, useState } from 'react'
import { Boton, IconoCentral } from '../atomos'
import { listarCentralesNuevas, asignarCentral } from '../../services/api'
import Ventana from './Ventana'
import styles from './FormularioCentral.module.css'

export default function FormularioCentral({ ambientes = [], token, onClose, onAgregarAmbiente, onAsignada, ambienteInicialId }) {
  const [ambienteId, setAmbienteId] = useState(ambienteInicialId ?? ambientes[0]?.id ?? '')
  const [central, setCentral] = useState(null)
  const [cargando, setCargando] = useState(true)
  const [guardando, setGuardando] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let vigente = true
    listarCentralesNuevas(token).then((respuesta) => {
      if (!vigente) return
      if (respuesta.ok) setCentral(respuesta.centrales?.[0] ?? null)
      else setError(respuesta.mensaje || 'No se pudo buscar la central.')
      setCargando(false)
    })
    return () => { vigente = false }
  }, [token])

  const ambienteElegido = ambientes.find((ambiente) => ambiente.id === ambienteId)
  const puedeAgregar = Boolean(central && ambienteElegido && !cargando && !guardando)
  const textoBoton = ambienteElegido ? `Agregar a ${ambienteElegido.nombre}`.slice(0, 20) : 'Agregar central'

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
    <Ventana titulo="Agregar una central" texto="Cada central cuida hasta 6 macetas." onClose={onClose}>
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
              <p className={styles.ayuda}>Enchúfala cerca de las otras y mantén presionado su botón 3 segundos, hasta que su luz parpadee.</p>
              <div className={styles.centralEncontrada}>
                <span className={styles.iconoCentral}><IconoCentral /></span>
                <span className={styles.infoCentral}>
                  <strong>{cargando ? 'Buscando central…' : central?.nombre ?? 'No se encontró ninguna central'}</strong>
                  <span>{central ? `Lista para unirse a ${ambienteElegido?.nombre ?? 'un ambiente'}` : 'Enciéndela y vuelve a abrir esta ventana.'}</span>
                </span>
                {central && <span className={styles.estado}>Conectada</span>}
              </div>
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
