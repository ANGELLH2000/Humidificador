import styles from './PuntoEstado.module.css'

const NOMBRES = { bien: 'Bien', atencion: 'Atención', problema: 'Problema', apagado: 'Sin datos' }

// Átomo PuntoEstado: punto de color. estado: "bien", "atencion", "problema" o "apagado".
export default function PuntoEstado({ estado = 'bien', tamano = 8 }) {
  return (
    <span
      role="img"
      aria-label={NOMBRES[estado]}
      className={`${styles.punto} ${styles[estado]}`}
      style={{ width: tamano, height: tamano }}
    />
  )
}
