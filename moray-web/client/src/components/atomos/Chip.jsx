import { LIMITES, recortar } from './limites'
import styles from './Chip.module.css'

// Átomo Chip: un dato corto en una cápsula. tono: "claro" (blanco), "brote" o "dato".
// Cada vez que el dato cambia, el fondo se vuelve a llenar de izquierda a derecha
// (de 0 a 100 % de ancho, con el color de 30 a 100 % de opacidad). animar={false} lo apaga.
// El texto tiene como máximo LIMITES.Chip.texto letras.
export default function Chip({ tono = 'claro', animar = true, children }) {
  const texto = recortar(String(children ?? ''), LIMITES.Chip.texto, 'Chip')
  return (
    <span className={`${styles.chip} ${styles[tono]}`}>
      {/* key={texto}: si el dato cambia, el relleno se crea de nuevo y la animación se repite */}
      <span key={texto} aria-hidden="true" className={`${styles.relleno} ${animar ? styles.animado : ''}`} />
      <span className={styles.texto}>{texto}</span>
    </span>
  )
}
