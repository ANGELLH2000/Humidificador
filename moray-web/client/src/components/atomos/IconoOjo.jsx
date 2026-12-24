import { LIMITES, acotar } from './limites'

// Átomo IconoOjo: un ojo dibujado con líneas. Con tachado={true} lleva una raya encima
// (se usa cuando la contraseña está a la vista, para indicar que se puede volver a ocultar).
// Toma el color del texto que lo rodea (currentColor).
export default function IconoOjo({ tachado = false, tamano = 20 }) {
  tamano = acotar(tamano, LIMITES.IconoOjo.tamano)
  return (
    <svg aria-hidden="true" width={tamano} height={tamano} viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" style={{ flex: 'none' }}>
      <path d="M2.5 12s3.5-6.5 9.5-6.5 9.5 6.5 9.5 6.5-3.5 6.5-9.5 6.5S2.5 12 2.5 12Z" />
      <circle cx="12" cy="12" r="3" />
      {tachado && <path d="M4 20 20 4" />}
    </svg>
  )
}
