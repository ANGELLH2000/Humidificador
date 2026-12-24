import { Boton, Campo } from '../atomos'
import Ventana from './Ventana'
import styles from './FormularioAmbiente.module.css'

export default function FormularioAmbiente({ onClose }) {
  return (
    <Ventana titulo="Crear un ambiente" texto="Un ambiente es un lugar de tu casa." onClose={onClose}>
      <div className={styles.detalle}>
        <label className={styles.etiqueta} htmlFor="nombre-ambiente">¿Cómo se llama el lugar?</label>
        <Campo id="nombre-ambiente" name="nombreAmbiente" maxLength={24} placeholder="Por ejemplo: Sala o Mi cuarto" />
      </div>

      <footer className={styles.acciones}>
        <div><Boton variante="secundario" onClick={onClose}>Cancelar</Boton></div>
        <div><Boton onClick={onClose}>Crear ambiente</Boton></div>
      </footer>
    </Ventana>
  )
}
