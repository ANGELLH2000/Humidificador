import { useContext } from 'react'
import { LIMITES, acotar, normalizar } from './limites'
import { IconosPropios } from './iconosPropios'
import { PLANTAS, MACETA } from './plantas'
import styles from './IconoMaceta.module.css'

// Átomo IconoMaceta: una planta en su maceta.
// planta: el nombre de un archivo de la carpeta plantas/ ("genérica", "helecho", "tomate"...),
// con o sin tilde.
// Un nombre desconocido dibuja la genérica. conFondo la pone sobre un cuadro Andén.
// animado (normal true): al pasar el mouse la planta se mece y la maceta da un saltito.
export default function IconoMaceta({ planta = 'generica', tamano = 40, conFondo = false, animado = true }) {
  tamano = acotar(tamano, LIMITES.IconoMaceta.tamano)
  const propio = useContext(IconosPropios)[normalizar(planta)]
  let elegida = PLANTAS[normalizar(planta)]
  if (!elegida && !propio) {
    if (import.meta.env.DEV) console.warn(`IconoMaceta: no hay dibujo para "${planta}"; uso la genérica.`)
    elegida = PLANTAS.generica
  }
  const clases = [styles.icono, animado ? styles.animado : '', conFondo ? styles.fondo : ''].join(' ')
  const estilo = conFondo ? { padding: tamano * 0.2, borderRadius: tamano * 0.3 } : undefined
  if (propio) {
    return (
      <span className={clases} style={estilo}>
        <img className={styles.planta} src={propio} width={tamano} height={tamano} alt="" />
      </span>
    )
  }
  return (
    <span className={clases} style={estilo}>
      <svg aria-hidden="true" width={tamano} height={tamano} viewBox="0 0 40 40" fill="none" overflow="visible">
        <g className={styles.planta}>{elegida.dibujo}</g>
        <g className={styles.maceta}>{MACETA}</g>
        {elegida.frente && <g className={styles.planta}>{elegida.frente}</g>}
      </svg>
    </span>
  )
}
