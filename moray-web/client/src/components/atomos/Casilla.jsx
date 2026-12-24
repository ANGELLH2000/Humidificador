import { LIMITES, recortar } from './limites'
import styles from './Casilla.module.css'

// Átomo Casilla: cuadro para marcar sí o no, con su texto al lado.
// Recibe checked y onChange como un <input type="checkbox">.
export default function Casilla({ etiqueta, ...resto }) {
  return (
    <label className={styles.casilla}>
      <input type="checkbox" className={styles.cuadro} {...resto} />
      {recortar(etiqueta, LIMITES.Casilla.etiqueta, 'Casilla')}
    </label>
  )
}
