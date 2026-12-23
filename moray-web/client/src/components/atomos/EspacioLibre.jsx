import styles from './EspacioLibre.module.css'

// Átomo EspacioLibre: lugar punteado donde todavía no hay maceta.
export default function EspacioLibre({ texto = 'Libre', alto = 80 }) {
  return <div className={styles.libre} style={{ height: alto }}>{texto}</div>
}
