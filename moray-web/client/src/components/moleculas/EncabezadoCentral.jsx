import { IconoCentral, Chip } from '../atomos'
import { LIMITES, MAX_MACETAS, recortar, acotar } from '../atomos/limites'
import EstadoConexion from './EstadoConexion'
import styles from './EncabezadoCentral.module.css'

// Molécula EncabezadoCentral = átomo IconoCentral + nombre + molécula EstadoConexion + átomo Chip.
// macetas: cuántas tiene la central; capacidad: cuántas acepta. El chip muestra "n de capacidad".
export default function EncabezadoCentral({ nombre, minutos = 0, macetas = 0, capacidad = MAX_MACETAS }) {
  const n = acotar(macetas, [0, capacidad])
  return (
    <div className={styles.encabezado}>
      <IconoCentral />
      <div className={styles.textos}>
        <span className={styles.nombre}>{recortar(nombre, LIMITES.EncabezadoCentral.nombre, 'EncabezadoCentral')}</span>
        <EstadoConexion minutos={minutos} />
      </div>
      <Chip>{`${n} de ${capacidad}`}</Chip>
    </div>
  )
}
