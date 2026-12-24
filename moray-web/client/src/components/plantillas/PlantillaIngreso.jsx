import { LogoMoray } from '../atomos'
import styles from './PlantillaIngreso.module.css'

// Plantilla PlantillaIngreso: la pantalla partida en dos mitades.
// A la izquierda la marca (logo y frase de Moray); a la derecha el lugar del formulario (children).
// Los anillos del fondo van detrás del texto, muy suaves. En el celular las dos mitades se apilan.
export default function PlantillaIngreso({ children, alto = '100vh' }) {
  return (
    <div className={styles.ingreso} style={{ minHeight: alto }}>
      <section className={styles.marca} aria-label="Moray">
        <svg className={styles.anillos} aria-hidden="true" viewBox="0 0 120 80" fill="none" stroke="currentColor" strokeWidth="1.6">
          <ellipse cx="60" cy="38" rx="56" ry="30" /><ellipse cx="60" cy="45" rx="44" ry="23" />
          <ellipse cx="60" cy="52" rx="32" ry="16" /><ellipse cx="60" cy="58" rx="20" ry="9" />
        </svg>
        <div className={styles.capa}>
          <LogoMoray variante="oscuro" alto={48} />
        </div>
        <div className={styles.capa}>
          <p className={styles.frase}>Cada planta, su clima</p>
          <p className={styles.lema}>Red de módulos que cuidan tus plantas. Mira cómo están, cuándo regarlas y qué necesitan.</p>
        </div>
      </section>
      <section className={styles.lugar}>{children}</section>
    </div>
  )
}
