import { LIMITES, recortar } from './limites'
import styles from './Boton.module.css'

// Átomo Boton. variante: "principal" (verde), "secundario" (blanco con borde) o "punteado".
// El texto tiene como máximo LIMITES.Boton.texto letras; si pasa, se corta con "…".
// Todo lo demás (onClick, type, disabled...) pasa directo al <button>.
export default function Boton({ variante = 'principal', anchoCompleto = false, type = 'button', children, ...resto }) {
  const clases = [styles.boton, styles[variante], anchoCompleto ? styles.ancho : ''].join(' ')
  const texto = recortar(children, LIMITES.Boton.texto, 'Boton')
  return (
    <button type={type} className={clases} title={texto !== children ? children : undefined} {...resto}>
      {texto}
    </button>
  )
}
