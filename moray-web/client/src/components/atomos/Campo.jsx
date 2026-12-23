import styles from './Campo.module.css'

// Átomo Campo: caja para escribir. Recibe lo mismo que un <input>: type, value, onChange,
// placeholder, id, name... "invalido" lo pinta de rojo cuando el dato está mal.
export default function Campo({ type = 'text', invalido = false, ...resto }) {
  return (
    <input
      type={type}
      className={`${styles.campo} ${invalido ? styles.invalido : ''}`}
      aria-invalid={invalido || undefined}
      {...resto}
    />
  )
}
