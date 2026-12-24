import { IconoMaceta, PuntoEstado } from '../atomos'
import { LIMITES, recortar } from '../atomos/limites'
import styles from './Maceta.module.css'

// Molécula Maceta (la pastilla de cada planta) = átomo IconoMaceta + nombre (+ PuntoEstado si algo pasa).
// planta elige el dibujo; nombre es lo que se lee. estado "atencion" o "problema" muestra un punto.
// Con onClick se vuelve un botón (para entrar al detalle de la maceta).
export default function Maceta({ nombre, planta = 'genérica', estado, alto = 80, onClick }) {
  const texto = recortar(nombre, LIMITES.Maceta.nombre, 'Maceta')
  const clases = `${styles.maceta} ${estado === 'atencion' ? styles.atencion : ''}`
  const contenido = (
    <>
      {estado && estado !== 'bien' && (
        <span className={styles.aviso}><PuntoEstado estado={estado} tamano={10} /></span>
      )}
      <IconoMaceta planta={planta} tamano={Math.min(40, alto - 34)} />
      <span className={styles.nombre}>{texto}</span>
    </>
  )
  if (onClick) {
    return <button type="button" data-animar className={`${clases} ${styles.boton}`} style={{ height: alto }} onClick={onClick}>{contenido}</button>
  }
  return <div data-animar className={clases} style={{ height: alto }}>{contenido}</div>
}
