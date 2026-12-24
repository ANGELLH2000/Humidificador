import { Boton } from '../atomos'
import { LIMITES, recortar } from '../atomos/limites'
import styles from './AvisoPaso.module.css'

// Molécula AvisoPaso = texto + átomo Boton. Propone el siguiente paso.
// titulo va en negrita al inicio (por ejemplo "Siguiente paso:"); accion es el texto del botón.
export default function AvisoPaso({ titulo = 'Siguiente paso:', texto, accion, onClick }) {
  return (
    <section className={styles.aviso}>
      <p className={styles.texto}>
        <strong>{titulo}</strong> {recortar(texto, LIMITES.AvisoPaso.texto, 'AvisoPaso')}
      </p>
      {accion && <Boton onClick={onClick}>{accion}</Boton>}
    </section>
  )
}
