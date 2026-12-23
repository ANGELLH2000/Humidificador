import styles from './Chip.module.css'

// Átomo Chip: un dato corto en una cápsula. tono: "claro" (blanco), "brote" o "dato".
export default function Chip({ tono = 'claro', children }) {
  return <span className={`${styles.chip} ${styles[tono]}`}>{children}</span>
}
