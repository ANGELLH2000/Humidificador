import styles from './PlantillaIngreso.module.css'

// Plantilla PlantillaIngreso: la pantalla partida en dos mitades.
// A la izquierda la marca (frase de Moray); a la derecha el lugar del formulario (children).
// En el celular las dos mitades se apilan.
export default function PlantillaIngreso({ children, alto = '100vh' }) {
  return (
    <div className={styles.ingreso} style={{ minHeight: alto }}>
      <section className={styles.marca} aria-label="Moray">
        <div className={styles.logo}>Moray</div>
        <div>
          <p className={styles.frase}>Cada planta, su clima</p>
          <p className={styles.lema}>Red de módulos que cuidan tus plantas. Mira cómo están, cuándo regarlas y qué necesitan.</p>
        </div>
        <svg className={styles.anillos} aria-hidden="true" viewBox="0 0 120 80" fill="none" stroke="#2F5A3C" strokeWidth="1.6">
          <ellipse cx="60" cy="38" rx="56" ry="30" /><ellipse cx="60" cy="45" rx="44" ry="23" />
          <ellipse cx="60" cy="52" rx="32" ry="16" /><ellipse cx="60" cy="58" rx="20" ry="9" />
        </svg>
      </section>
      <section className={styles.lugar}>{children}</section>
    </div>
  )
}
