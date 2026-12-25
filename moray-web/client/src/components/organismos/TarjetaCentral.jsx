import { Boton, EspacioLibre } from '../atomos'
import { MAX_MACETAS } from '../atomos/limites'
import { EncabezadoCentral, Maceta } from '../moleculas'
import styles from './TarjetaCentral.module.css'

function resumen(macetas) {
  const problema = macetas.filter((m) => m.estado === 'problema').length
  const atencion = macetas.filter((m) => m.estado === 'atencion').length
  if (problema) return [`${problema} ${problema === 1 ? 'maceta necesita' : 'macetas necesitan'} ayuda`, 'problema']
  if (atencion) return [`${atencion} ${atencion === 1 ? 'maceta pide' : 'macetas piden'} atención`, 'atencion']
  return ['Todo bien', 'bien']
}

// Organismo TarjetaCentral = molécula EncabezadoCentral + un lugar por cada maceta que acepta la central (molécula Maceta o átomo EspacioLibre)
// + un pie con el estado general y "Entrar". macetas es una lista de { nombre, planta, estado } (máximo: capacidad).
export default function TarjetaCentral({ nombre, minutos = 0, macetas = [], capacidad = MAX_MACETAS, onEntrar, onElegirMaceta }) {
  if (macetas.length > capacidad && import.meta.env.DEV) {
    console.warn(`TarjetaCentral: ${nombre} tiene ${macetas.length} macetas; solo se muestran ${capacidad}.`)
  }
  const lista = macetas.slice(0, capacidad)
  const [textoResumen, estado] = resumen(lista)
  return (
    <article className={`${styles.tarjeta} ${onEntrar ? styles.clicable : ''}`} onClick={onEntrar} data-robot>
      <EncabezadoCentral nombre={nombre} minutos={minutos} macetas={lista.length} capacidad={capacidad} />
      <div className={styles.lugares}>
        {Array.from({ length: capacidad }, (_, i) => {
          const m = lista[i]
          return m
            ? <Maceta key={i} nombre={m.nombre} planta={m.planta} estado={m.estado}
                onClick={onElegirMaceta ? () => onElegirMaceta(m, i) : undefined} />
            : <EspacioLibre key={i} />
        })}
      </div>
      <div className={styles.pie}>
        <span className={`${styles.resumen} ${styles[estado]}`}>{textoResumen}</span>
        {onEntrar && <div><Boton>Entrar →</Boton></div>}
      </div>
    </article>
  )
}
