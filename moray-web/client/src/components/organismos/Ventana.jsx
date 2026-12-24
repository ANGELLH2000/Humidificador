import styles from './Ventana.module.css'

export default function Ventana({ etiqueta = 'Nuevo', titulo, texto, onClose, children }) {
  return (
    <div className={styles.fondo}>
      <section
        className={styles.ventana}
        role="dialog"
        aria-modal="true"
        aria-labelledby="titulo-ventana"
        aria-describedby="texto-ventana"
      >
        <header className={styles.cabecera}>
          <div className={styles.encabezadoTexto}>
            <span className={styles.etiqueta}>{etiqueta}</span>
            <h2 id="titulo-ventana" className={styles.titulo}>{titulo}</h2>
            <p id="texto-ventana" className={styles.texto}>{texto}</p>
          </div>
          <button className={styles.cerrar} type="button" onClick={onClose} aria-label="Cerrar ventana">
            ×
          </button>
        </header>
        <div className={styles.contenido}>{children}</div>
      </section>
    </div>
  )
}
