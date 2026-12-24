import { LIMITES, acotar } from './limites'

import { PLANTAS, MACETA } from './plantas'

// Átomo IconoMaceta: una planta en su maceta.
// planta: "generica" (la de ejemplo), "helecho", "tomate", "cactus", "suculenta" o "poto".
// Un nombre desconocido dibuja la genérica. conFondo la pone sobre un cuadro Andén.
export default function IconoMaceta({ planta = 'generica', tamano = 40, conFondo = false }) {
  tamano = acotar(tamano, LIMITES.IconoMaceta.tamano)
  let dibujoPlanta = PLANTAS[planta]
  if (!dibujoPlanta) {
    if (import.meta.env.DEV) console.warn(`IconoMaceta: no hay dibujo para "${planta}"; uso la genérica.`)
    dibujoPlanta = PLANTAS.generica
  }
  const dibujo = (
    <svg aria-hidden="true" width={tamano} height={tamano} viewBox="0 0 40 40" fill="none">
      {dibujoPlanta}
      {MACETA}
    </svg>
  )
  if (!conFondo) return dibujo
  return (
    <span style={{
      display: 'inline-flex', padding: tamano * 0.2, borderRadius: tamano * 0.3,
      background: 'var(--moray-anden)',
    }}>
      {dibujo}
    </span>
  )
}
