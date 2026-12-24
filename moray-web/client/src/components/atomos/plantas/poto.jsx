const V = 'var(--moray-verde)'

export default {
  nombre: 'poto',
  etiqueta: 'Poto',
  dibujo: (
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
