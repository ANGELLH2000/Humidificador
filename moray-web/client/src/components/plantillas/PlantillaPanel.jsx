import { MenuLateral } from '../organismos'
import styles from './PlantillaPanel.module.css'

// Plantilla PlantillaPanel: el plano de todas las pantallas después de entrar.
// Lugares: el organismo MenuLateral a un lado y, al otro, un encabezado (subtitulo, titulo, accion)
// y la zona de contenido, una grilla donde cada Ambiente ocupa una fila completa.
// La plantilla no tiene datos: solo dice dónde va cada cosa.
export default function PlantillaPanel({ menuActivo = 'ambientes', menuOpciones, onMenu, subtitulo, titulo, accion, children, alto = '100vh' }) {
  return (
    <div className={styles.panel} style={{ minHeight: alto }}>
      <MenuLateral activo={menuActivo} opciones={menuOpciones} onElegir={onMenu} />
      <main className={styles.contenido}>
        {(titulo || subtitulo || accion) && (
          <header className={styles.encabezado}>
            <div className={styles.textos}>
              {subtitulo && <p className={styles.subtitulo}>{subtitulo}</p>}
              <h1 className={styles.titulo}>{titulo}</h1>
            </div>
            {accion}
          </header>
        )}
        <div className={styles.grilla}>{children}</div>
      </main>
    </div>
  )
}
