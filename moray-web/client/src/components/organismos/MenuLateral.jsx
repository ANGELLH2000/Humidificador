import { LIMITES, recortar } from '../atomos/limites'
import styles from './MenuLateral.module.css'

const OPCIONES = [
  { id: 'ambientes', texto: 'Ambientes' },
  { id: 'avisos', texto: 'Avisos' },
]

// Organismo MenuLateral = la marca Moray + una lista de enlaces (Ambientes, Avisos...).
// activo marca la opción de la pantalla actual. onElegir recibe el id de la opción tocada.
// En pantallas angostas se vuelve una barra arriba.
export default function MenuLateral({ activo = 'ambientes', opciones = OPCIONES, onElegir }) {
  const lista = opciones.slice(0, LIMITES.MenuLateral.opciones)
  return (
    <nav className={styles.menu} aria-label="Menú principal">
      <div className={styles.marca}>
        <span className={styles.sello} aria-hidden="true">
          <svg viewBox="0 0 40 40" width="26" height="26" fill="none" stroke="var(--moray-verde)" strokeWidth="2">
            <ellipse cx="20" cy="17" rx="16" ry="8.5" /><ellipse cx="20" cy="20" rx="11.5" ry="6" />
            <ellipse cx="20" cy="23" rx="7" ry="3.6" /><ellipse cx="20" cy="25.5" rx="2.8" ry="1.4" />
          </svg>
        </span>
        Moray
      </div>
      <ul className={styles.lista}>
        {lista.map((o) => (
          <li key={o.id}>
            <button type="button" className={`${styles.opcion} ${o.id === activo ? styles.activa : ''}`}
              aria-current={o.id === activo ? 'page' : undefined} onClick={() => onElegir?.(o.id)}>
              {recortar(o.texto, LIMITES.MenuLateral.texto, 'MenuLateral')}
            </button>
          </li>
        ))}
      </ul>
    </nav>
  )
}
