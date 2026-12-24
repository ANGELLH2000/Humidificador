const V = 'var(--moray-verde)'
const HUECO = 'var(--moray-anden)'

export default {
  nombre: 'monstera',
  etiqueta: 'Monstera',
  dibujo: (
    <g>
      <path d="M19 24C18 19 15 16 12 14M21 24C22 18 25 14 28 11" stroke={V} strokeWidth="1.6" strokeLinecap="round" fill="none" />
      <path d="M12 6C5 6 3 13 6 17C8 20 13 20 15 17C17 13 16 6 12 6Z" fill={V} />
      <path d="M28 3C22 3 20 9 22 13C24 17 30 17 32 13C35 8 33 3 28 3Z" fill={V} />
      <path d="M8 10l3 3M7 14l4 1M26 7l3 2.5M24 11l4 1" stroke={HUECO} strokeWidth="1.2" strokeLinecap="round" />
    </g>
  ),
}
