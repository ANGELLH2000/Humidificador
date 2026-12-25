import { LIMITES, acotar } from './limites'
import styles from './IconoCentral.module.css'

// Átomo IconoCentral: el robotcito que representa a una central.
export default function IconoCentral({ tamano = 40, invertido = false }) {
  tamano = acotar(tamano, LIMITES.IconoCentral.tamano)
  return (
    <span
      aria-hidden="true"
      className={styles.icono}
      style={{
        width: tamano, height: tamano, flex: 'none', borderRadius: tamano * 0.3,
        background: invertido ? 'var(--moray-brote)' : 'var(--moray-verde)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
      }}
    >
      <svg className={styles.robot} width={tamano * 0.6} height={tamano * 0.6} viewBox="0 0 24 24" fill="none"
        stroke={invertido ? 'var(--moray-verde)' : 'var(--moray-brote)'} strokeWidth="1.8" strokeLinecap="round">
        <rect x="5" y="7" width="14" height="12" rx="3" />
        <path className={styles.antenaIzquierda} d="M9 7V4" />
        <path className={styles.antenaDerecha} d="M15 7V4" />
        <path className={styles.ojos} d="M9 12h.01M15 12h.01" />
        <path d="M10 16h4" />
      </svg>
    </span>
  )
}
