import { LIMITES, recortar } from './limites'
import styles from './Campo.module.css'

// Átomo Campo: caja para escribir. Recibe lo mismo que un <input>: type, value, onChange,
// placeholder, id, name... "invalido" lo pinta de rojo cuando el dato está mal.
export default function Campo({ type = 'text', invalido = false, placeholder, ...resto }) {
  return (
    <input
      type={type}
      placeholder={recortar(placeholder, LIMITES.Campo.placeholder, 'Campo')}
      className={`${styles.campo} ${invalido ? styles.invalido : ''}`}
      aria-invalid={invalido || undefined}
      {...resto}
    />
  )
}
