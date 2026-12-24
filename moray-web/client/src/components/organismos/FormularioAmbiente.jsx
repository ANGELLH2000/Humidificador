import { useState } from 'react'
import { Boton, Campo } from '../atomos'
import Ventana from './Ventana'
import styles from './FormularioAmbiente.module.css'

export default function FormularioAmbiente({ onClose, onCrear }) {
  const [nombre, setNombre] = useState('')
  const [error, setError] = useState('')
  const [guardando, setGuardando] = useState(false)

  async function guardar(evento) {
    evento.preventDefault()
    const nombreLimpio = nombre.trim()
    const longitud = Array.from(nombreLimpio).length
    if (longitud < 1) {
      setError('Escribe el nombre del ambiente.')
      return
    }
    if (longitud > 24) {
      setError('El nombre puede tener hasta 24 caracteres.')
      return
    }

    setError('')
    setGuardando(true)
    try {
      const resultado = await onCrear(nombreLimpio)
      if (resultado?.ok) {
        onClose()
      } else {
        setError(resultado?.mensaje || 'No se pudo guardar el ambiente.')
      }
    } catch {
      setError('No se pudo guardar el ambiente.')
    } finally {
      setGuardando(false)
    }
  }

  return (
    <Ventana titulo="Crear un ambiente" texto="Un ambiente es un lugar de tu casa." onClose={onClose}>
      <form onSubmit={guardar}>
        <div className={styles.detalle}>
          <label className={styles.etiqueta} htmlFor="nombre-ambiente">¿Cómo se llama el lugar?</label>
          <Campo
            id="nombre-ambiente"
            name="nombreAmbiente"
            value={nombre}
            onChange={(evento) => {
              setNombre(evento.target.value)
              setError('')
            }}
            maxLength={24}
            placeholder="Por ejemplo: Sala o Mi cuarto"
            autoComplete="off"
          />
        </div>

        {error && <p className={styles.error} role="alert">{error}</p>}

        <footer className={styles.acciones}>
          <div><Boton variante="secundario" onClick={onClose}>Cancelar</Boton></div>
          <div><Boton type="submit" disabled={guardando}>{guardando ? 'Guardando…' : 'Crear ambiente'}</Boton></div>
        </footer>
      </form>
    </Ventana>
  )
}
