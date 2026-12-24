import { useState } from 'react'
import { Boton, Campo } from '../atomos'
import Ventana from './Ventana'
import styles from './FormularioAmbiente.module.css'

export default function FormularioEliminarCentral({ nombre, onClose, onEliminar }) {
  const [texto, setTexto] = useState('')
  const [error, setError] = useState('')
  const [eliminando, setEliminando] = useState(false)
  const confirmado = texto.trim().toLowerCase() === 'eliminar'

  async function eliminar(evento) {
    evento.preventDefault()
    if (!confirmado) return

    setError('')
    setEliminando(true)
    const resultado = await onEliminar()
    setEliminando(false)
    if (!resultado?.ok) {
      setError(resultado?.mensaje || 'No se pudo eliminar la central.')
    }
  }

  return (
    <Ventana etiqueta="Eliminar" titulo="Eliminar central" texto={`Se borrará ${nombre} con todas sus lecturas. No se puede deshacer.`} onClose={onClose}>
      <form onSubmit={eliminar}>
        <div className={styles.detalle}>
          <label className={styles.etiqueta} htmlFor="confirmar-eliminar">Escribe eliminar para confirmar</label>
          <Campo
            id="confirmar-eliminar"
            name="confirmarEliminar"
            value={texto}
            onChange={(evento) => {
              setTexto(evento.target.value)
              setError('')
            }}
            placeholder="eliminar"
            autoComplete="off"
          />
        </div>

        {error && <p className={styles.error} role="alert">{error}</p>}

        <footer className={styles.acciones}>
          <div><Boton variante="secundario" onClick={onClose}>Cancelar</Boton></div>
          <div><Boton type="submit" disabled={!confirmado || eliminando}>{eliminando ? 'Eliminando…' : 'Eliminar central'}</Boton></div>
        </footer>
      </form>
    </Ventana>
  )
}
