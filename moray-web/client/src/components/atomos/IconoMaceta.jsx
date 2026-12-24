import { LIMITES, acotar, normalizar } from './limites'
import { PLANTAS, MACETA } from './plantas'
import styles from './IconoMaceta.module.css'

// Átomo IconoMaceta: una planta en su maceta.
// planta: el nombre de un archivo de la carpeta plantas/ ("genérica", "helecho", "tomate"...),
// con o sin tilde.
// Un nombre desconocido dibuja la genérica. conFondo la pone sobre un cuadro Andén.
// animado (normal true): al pasar el mouse la planta se mece y la maceta da un saltito.
export default function IconoMaceta({ planta = 'generica', tamano = 40, conFondo = false, animado = true }) {
  tamano = acotar(tamano, LIMITES.IconoMaceta.tamano)
  let elegida = PLANTAS[normalizar(planta)]
  if (!elegida) {
    if (import.meta.env.DEV) console.warn(`IconoMaceta: no hay dibujo para "${planta}"; uso la genérica.`)
    elegida = PLANTAS.generica
  }
  const clases = [styles.icono, animado ? styles.animado : '', conFondo ? styles.fondo : ''].join(' ')
  return (
    <span className={clases} style={conFondo ? { padding: tamano * 0.2, borderRadius: tamano * 0.3 } : undefined}>
      <svg aria-hidden="true" width={tamano} height={tamano} viewBox="0 0 40 40" fill="none" overflow="visible">
        <g className={styles.planta}>{elegida.dibujo}</g>
        <g className={styles.maceta}>{MACETA}</g>
      </svg>
    </span>
  )
}
