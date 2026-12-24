import { LIMITES, UMBRALES_TEMPERATURA, recortar, normalizar } from './limites'
import styles from './Chip.module.css'

// Elige el tono según la temperatura en °C: frío, templado o calor.
function tonoDeTemperatura(t) {
  if (t < UMBRALES_TEMPERATURA.baja) return 'frio'
  if (t > UMBRALES_TEMPERATURA.alta) return 'calor'
  return 'templado'
}

// Átomo Chip: un dato corto en una cápsula.
// tono: "claro" (blanco), "brote", "dato", o de temperatura: "frío", "templado", "calor" (con o sin tilde).
// Con temperatura={número} el chip elige solo su tono y muestra "número °C".
// Cada vez que el dato cambia, el fondo se vuelve a llenar de izquierda a derecha
// (de 0 a 100 % de ancho, con el color de 30 a 100 % de opacidad). animar={false} lo apaga.
// El texto tiene como máximo LIMITES.Chip.texto letras.
export default function Chip({ tono = 'claro', temperatura, animar = true, children }) {
  const conTemperatura = typeof temperatura === 'number'
  const tonoFinal = conTemperatura ? tonoDeTemperatura(temperatura) : normalizar(tono)
  const contenido = conTemperatura && children == null ? `${temperatura} °C` : String(children ?? '')
  const texto = recortar(contenido, LIMITES.Chip.texto, 'Chip')
  return (
    <span className={`${styles.chip} ${styles[tonoFinal]}`}>
      {/* key={texto}: si el dato cambia, el relleno se crea de nuevo y la animación se repite */}
      <span key={texto} aria-hidden="true" className={`${styles.relleno} ${animar ? styles.animado : ''}`} />
      <span className={styles.texto}>{texto}</span>
    </span>
  )
}
