const V = 'var(--moray-verde)'
const FLOR = 'var(--moray-brote)'

export default {
  nombre: 'orquidea',
  etiqueta: 'Orquídea',
  dibujo: (
    <g>
      <path d="M18 24C17 16 20 9 27 6" stroke={V} strokeWidth="1.5" strokeLinecap="round" fill="none" />
      <path d="M17 24c-5-1-9-3-11-6 5 0 9 2 11 6zM20 24c4-2 8-2 11-1-3 2-7 3-11 1z" fill={V} />
      {[[27, 6], [21, 10]].map(([x, y]) => (
        <g key={x}>
          <circle cx={x - 2.4} cy={y} r="2.2" fill={FLOR} />
          <circle cx={x + 2.4} cy={y} r="2.2" fill={FLOR} />
          <circle cx={x} cy={y - 2.4} r="2.2" fill={FLOR} />
          <circle cx={x} cy={y + 2.2} r="2" fill={FLOR} />
          <circle cx={x} cy={y} r="1.2" fill={V} />
        </g>
      ))}
    </g>
  ),
}
