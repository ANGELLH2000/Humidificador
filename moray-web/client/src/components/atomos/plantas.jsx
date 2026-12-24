// Dibujos de las plantas del átomo IconoMaceta. Para sumar una planta, agrega su dibujo aquí.
const V = 'var(--moray-verde)'
export const MACETA = <path d="M10 24h20l-1 3h-18zM11.5 27h17l-2 9h-13z" fill={V} />

// Dibujo de cada planta sobre la misma maceta (cuadro de 40 x 40).
export const PLANTAS = {
  generica: (
    <path d="M20 25V8M20 12l-6-3M20 16l-8-3M20 20l-9-2M20 12l6-3M20 16l8-3M20 20l9-2"
      stroke={V} strokeWidth="2" strokeLinecap="round" />
  ),
  helecho: (
    <g stroke={V} strokeWidth="1.8" strokeLinecap="round" fill="none">
      <path d="M20 24C19 16 20 10 20 5" />
      <path d="M19 24C15 18 10 15 5 15" />
      <path d="M21 24C25 18 30 15 35 15" />
      <path d="M20 9l-3-1.5M20 9l3-1.5M20 13l-3.5-1.5M20 13l3.5-1.5M20 17l-4-1.5M20 17l4-1.5" />
      <path d="M11 16.5l0.5-3M14 18l0.8-3M8 15.5l0-2.6M29 16.5l-0.5-3M26 18l-0.8-3M32 15.5l0-2.6" />
    </g>
  ),
  tomate: (
    <g>
      <path d="M20 24V7M20 14l-6-4M20 11l5-3" stroke={V} strokeWidth="2" strokeLinecap="round" fill="none" />
      <ellipse cx="13" cy="9" rx="3.4" ry="1.8" fill={V} transform="rotate(30 13 9)" />
      <ellipse cx="26" cy="7" rx="3.2" ry="1.7" fill={V} transform="rotate(-25 26 7)" />
      <circle cx="14" cy="17" r="3.3" fill="var(--moray-temp-alta)" />
      <circle cx="25" cy="16" r="3" fill="var(--moray-temp-alta)" />
      <circle cx="21.5" cy="20.5" r="2.6" fill="var(--moray-temp-alta)" />
    </g>
  ),
  cactus: (
    <g fill={V}>
      <rect x="17" y="6" width="6" height="18" rx="3" />
      <path d="M17 17h-3.5a2.5 2.5 0 0 1-2.5-2.5V11a1.5 1.5 0 0 1 3 0v3h3z" />
      <path d="M23 14h3V9.5a1.5 1.5 0 0 1 3 0v4a3 3 0 0 1-3 3h-3z" />
    </g>
  ),
  suculenta: (
    <g fill={V}>
      <path d="M20 23C16 19 16 12 20 8C24 12 24 19 20 23Z" />
      <path d="M19 23C14 22 10 18 9 13C14 14 18 18 19 23Z" />
      <path d="M21 23C26 22 30 18 31 13C26 14 22 18 21 23Z" />
      <path d="M18 24C13 24 9 22 6 19C11 18 15 20 18 24Z" />
      <path d="M22 24C27 24 31 22 34 19C29 18 25 20 22 24Z" />
    </g>
  ),
  poto: (
    <g>
      <path d="M14 24C11 26 8 30 7 35M26 24C29 25 32 28 33 32M20 24V12" stroke={V} strokeWidth="1.6"
        strokeLinecap="round" fill="none" />
      <path d="M20 12c-3-4-7-1-4 3l4 3 4-3c3-4-1-7-4-3z" fill={V} />
      <path d="M8 30c-3-2-5 1-3 3l2.5 1.5 1.5-2.5c1-2-0.5-3-1-2z" fill={V} />
      <path d="M32 27c3-1 4 2 2 3.5l-2.5 1-1-2.6c-0.5-1.5 0.5-2 1.5-1.9z" fill={V} />
      <path d="M13 19c-3-2-5 1-3 3l3 1.5 1-3c0.5-1.5-0.5-1.8-1-1.5z" fill={V} />
    </g>
  ),
}

// Nombres válidos para la prop planta (los muestra la ficha de la vitrina).
export const NOMBRES_PLANTAS = Object.keys(PLANTAS)

