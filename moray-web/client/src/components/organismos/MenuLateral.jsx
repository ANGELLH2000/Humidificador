import { LogoMoray } from '../atomos'
import { LIMITES, recortar } from '../atomos/limites'
import styles from './MenuLateral.module.css'

const OPCIONES = [
  { id: 'ambientes', texto: 'Ambientes' },
  { id: 'avisos', texto: 'Avisos' },
]

// Organismo MenuLateral = átomo LogoMoray + una lista de enlaces (Ambientes, Avisos...).
// activo marca la opción de la pantalla actual. onElegir recibe el id de la opción tocada.
// En pantallas angostas se vuelve una barra arriba.
export default function MenuLateral({ activo = 'ambientes', opciones = OPCIONES, onElegir }) {
  const lista = opciones.slice(0, LIMITES.MenuLateral.opciones)
  return (
    <nav className={styles.menu} aria-label="Menú principal">
      <div className={styles.marca}>
        <LogoMoray variante="oscuro" alto={36} />
      </div>
      <ul className={styles.lista}>
        {lista.map((o) => (
          <li key={o.id}>
            <button type="button" className={`${styles.opcion} ${o.id === activo ? styles.activa : ''}`}
              aria-current={o.id === activo ? 'page' : undefined} onClick={() => onElegir?.(o.id)}>
              {recortar(o.texto, LIMITES.MenuLateral.texto, 'MenuLateral')}
              {o.contador > 0 && <span className={styles.contador}>{o.contador > 99 ? '99+' : o.contador}</span>}
            </button>
          </li>
        ))}
      </ul>
    </nav>
  )
}
