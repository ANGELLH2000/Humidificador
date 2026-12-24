import { Boton, Campo, IconoCentral } from '../atomos'
import Ventana from './Ventana'
import styles from './FormularioAmbiente.module.css'

export default function FormularioAmbiente({ onClose }) {
  return (
    <Ventana titulo="Crear un ambiente" texto="Un ambiente es un lugar de tu casa." onClose={onClose}>
      <div className={styles.pasos}>
        <section className={styles.paso}>
          <span className={styles.numero}>1</span>
          <div className={styles.detalle}>
            <label className={styles.etiqueta} htmlFor="nombre-ambiente">¿Cómo se llama el lugar?</label>
            <Campo id="nombre-ambiente" name="nombreAmbiente" maxLength={24} placeholder="Por ejemplo: Sala o Mi cuarto" />
          </div>
        </section>

        <section className={styles.paso}>
          <span className={styles.numero}>2</span>
          <div className={styles.detalle}>
            <h3 className={styles.tituloPaso}>Conecta tu central</h3>
            <p className={styles.ayuda}>Enchúfala y mantén presionado su botón 3 segundos, hasta que su luz parpadee.</p>
            <div className={styles.centralEncontrada}>
              <span className={styles.iconoCentral}><IconoCentral /></span>
              <span className={styles.infoCentral}>
                <strong>Central encontrada</strong>
                <span>Lista para unirse al ambiente</span>
              </span>
              <span className={styles.estado}>Conectada</span>
            </div>
          </div>
        </section>

        <section className={styles.paso}>
          <span className={styles.numero}>3</span>
          <div className={styles.detalle}>
            <label className={styles.etiqueta} htmlFor="nombre-central-ambiente">Ponle un nombre a la central</label>
            <Campo id="nombre-central-ambiente" name="nombreCentral" maxLength={16} placeholder="Central 1" />
          </div>
        </section>
      </div>

      <footer className={styles.acciones}>
        <div><Boton variante="secundario" onClick={onClose}>Cancelar</Boton></div>
        <div><Boton onClick={onClose}>Crear ambiente</Boton></div>
      </footer>
    </Ventana>
  )
}
