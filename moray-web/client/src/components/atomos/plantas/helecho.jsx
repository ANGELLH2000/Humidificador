const V = 'var(--moray-verde)'

export default {
  nombre: 'helecho',
  etiqueta: 'Helecho',
  dibujo: (
    <g stroke={V} strokeWidth="1.8" strokeLinecap="round" fill="none">
      <path d="M20 24C19 16 20 10 20 5" />
      <path d="M19 24C15 18 10 15 5 15" />
      <path d="M21 24C25 18 30 15 35 15" />
      <path d="M20 9l-3-1.5M20 9l3-1.5M20 13l-3.5-1.5M20 13l3.5-1.5M20 17l-4-1.5M20 17l4-1.5" />
      <path d="M11 16.5l0.5-3M14 18l0.8-3M8 15.5l0-2.6M29 16.5l-0.5-3M26 18l-0.8-3M32 15.5l0-2.6" />
    </g>
  ),
}
