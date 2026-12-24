import { Children } from 'react'
import { Boton } from '../atomos'
import { LIMITES, recortar } from '../atomos/limites'
import styles from './Ambiente.module.css'

// Organismo Ambiente = nombre del lugar + un organismo TarjetaCentral por cada central (children)
// + un átomo Boton punteado para agregar otra. Siempre ocupa una fila completa de la grilla.
// resumen se escribe solo con la cantidad de centrales si no se da.
export default function Ambiente({ nombre, resumen, onAgregarCentral, children }) {
  const centrales = Children.count(children)
  const texto = resumen ?? `${centrales} ${centrales === 1 ? 'central' : 'centrales'}`
  const nombreCorto = recortar(nombre, LIMITES.Ambiente.nombre, 'Ambiente')
  return (
    <section className={styles.ambiente} aria-label={`Ambiente ${nombre}`}>
      <div className={styles.cabecera}>
        <div className={styles.titulo}>
          <span className={styles.rotulo}>AMBIENTE:</span>
          <h2 className={styles.nombre}>{nombreCorto}</h2>
        </div>
        <span className={styles.resumen}>{texto}</span>
      </div>
      {centrales === 0 && <p className={styles.vacio}>Conecta tu primera central.</p>}
      <div className={styles.centrales}>
        {children}
        {onAgregarCentral && (
          <Boton variante="punteado" onClick={onAgregarCentral}>+ Agregar central</Boton>
        )}
      </div>
    </section>
  )
}
