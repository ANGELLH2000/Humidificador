import { LIMITES, acotar } from './limites'

// Átomo IconoMaceta: una planta en su maceta. conFondo la pone sobre un cuadro Andén.
export default function IconoMaceta({ tamano = 40, conFondo = false }) {
  tamano = acotar(tamano, LIMITES.IconoMaceta.tamano)
  const dibujo = (
    <svg aria-hidden="true" width={tamano} height={tamano} viewBox="0 0 40 40" fill="none">
      <path d="M20 25V8M20 12l-6-3M20 16l-8-3M20 20l-9-2M20 12l6-3M20 16l8-3M20 20l9-2"
        stroke="var(--moray-verde)" strokeWidth="2" strokeLinecap="round" />
      <path d="M10 24h20l-1 3h-18zM11.5 27h17l-2 9h-13z" fill="var(--moray-verde)" />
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
