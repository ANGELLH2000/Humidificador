import { useState } from 'react'
import { Boton, Campo } from '../atomos'
import Ventana from './Ventana'
import styles from './FormularioAmbiente.module.css'

export default function FormularioNombreCentral({ nombreActual, onClose, onGuardar }) {
  const [nombre, setNombre] = useState(nombreActual)
  const [error, setError] = useState('')
  const [guardando, setGuardando] = useState(false)

  async function guardar(evento) {
    evento.preventDefault()
    const nombreLimpio = nombre.trim()
    if (!nombreLimpio) {
      setError('Escribe el nombre de la central.')
      return
    }

    setError('')
    setGuardando(true)
    const resultado = await onGuardar(nombreLimpio)
    setGuardando(false)
    if (resultado?.ok) {
      onClose()
    } else {
      setError(resultado?.mensaje || 'No se pudo cambiar el nombre.')
    }
  }

  return (
    <Ventana etiqueta="Editar" titulo="Cambiar nombre" texto="Ponle a tu central el nombre que quieras." onClose={onClose}>
      <form onSubmit={guardar}>
        <div className={styles.detalle}>
          <label className={styles.etiqueta} htmlFor="nombre-central">Nombre de la central</label>
          <Campo
            id="nombre-central"
            name="nombreCentral"
            value={nombre}
            onChange={(evento) => {
              setNombre(evento.target.value)
              setError('')
            }}
            maxLength={16}
            autoComplete="off"
          />
        </div>

        {error && <p className={styles.error} role="alert">{error}</p>}

        <footer className={styles.acciones}>
          <div><Boton variante="secundario" onClick={onClose}>Cancelar</Boton></div>
          <div><Boton type="submit" disabled={guardando}>{guardando ? 'Guardando…' : 'Guardar nombre'}</Boton></div>
        </footer>
      </form>
    </Ventana>
  )
}
