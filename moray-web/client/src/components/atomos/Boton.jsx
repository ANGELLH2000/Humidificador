import styles from './Boton.module.css'

// Átomo Boton. variante: "principal" (verde), "secundario" (blanco con borde) o "punteado".
// Todo lo demás (onClick, type, disabled...) pasa directo al <button>.
export default function Boton({ variante = 'principal', anchoCompleto = false, type = 'button', children, ...resto }) {
  const clases = [styles.boton, styles[variante], anchoCompleto ? styles.ancho : ''].join(' ')
  return (
    <button type={type} className={clases} {...resto}>
      {children}
    </button>
  )
}
