import { useState } from 'react'
import { Boton, Campo } from '../atomos'
import Ventana from './Ventana'
import styles from './FormularioAmbiente.module.css'

export default function FormularioEliminarAmbiente({ nombre, onClose, onEliminar }) {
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
    if (resultado?.ok) {
      onClose()
    } else {
      setError(resultado?.mensaje || 'No se pudo eliminar el ambiente.')
    }
  }

  return (
    <Ventana etiqueta="Eliminar" titulo="Eliminar ambiente" texto={`Se borrará ${nombre}. Sus centrales y lecturas se guardan y puedes agregarlas a otro ambiente.`} onClose={onClose}>
      <form onSubmit={eliminar}>
        <div className={styles.detalle}>
          <label className={styles.etiqueta} htmlFor="confirmar-eliminar-ambiente">Escribe eliminar para confirmar</label>
          <Campo
            id="confirmar-eliminar-ambiente"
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
          <div><Boton type="submit" disabled={!confirmado || eliminando}>{eliminando ? 'Eliminando…' : 'Eliminar ambiente'}</Boton></div>
        </footer>
      </form>
    </Ventana>
  )
}
