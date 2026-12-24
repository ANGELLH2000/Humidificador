import { LIMITES, recortar, acotar } from './limites'
import styles from './EspacioLibre.module.css'

// Átomo EspacioLibre: lugar punteado donde todavía no hay maceta.
export default function EspacioLibre({ texto = 'Libre', alto = 80 }) {
  return (
    <div className={styles.libre} style={{ height: acotar(alto, LIMITES.EspacioLibre.alto) }}>
      {recortar(texto, LIMITES.EspacioLibre.texto, 'EspacioLibre')}
    </div>
  )
}
