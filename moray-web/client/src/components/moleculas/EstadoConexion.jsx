import { PuntoEstado } from '../atomos'
import { LIMITES } from '../atomos/limites'
import styles from './EstadoConexion.module.css'

function haceCuanto(min) {
  if (min < 1) return 'hace un momento'
  if (min < 60) return `hace ${Math.round(min)} min`
  const h = Math.round(min / 60)
  if (h < 24) return `hace ${h} h`
  const d = Math.round(h / 24)
  return `hace ${d} ${d === 1 ? 'día' : 'días'}`
}

// Molécula EstadoConexion = átomo PuntoEstado + texto.
// minutos: cuánto pasó desde el último dato. Hasta 5 min está en línea (verde), hasta 60 min
// "sin datos recientes" (ámbar) y más que eso "desconectada" (rojo). corto oculta "último dato".
export default function EstadoConexion({ minutos = 0, corto = false }) {
  const { enLinea, sinDatos } = LIMITES.EstadoConexion
  const m = Math.max(0, Number(minutos) || 0)
  const [estado, texto] = m <= enLinea ? ['bien', 'En línea']
    : m <= sinDatos ? ['atencion', 'Sin datos recientes'] : ['problema', 'Desconectada']
  return (
    <span className={styles.estado}>
      <PuntoEstado estado={estado} />
      {corto ? texto : `${texto} · último dato ${haceCuanto(m)}`}
    </span>
  )
}
