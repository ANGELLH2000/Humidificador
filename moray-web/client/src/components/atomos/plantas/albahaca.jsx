const V = 'var(--moray-verde)'

export default {
  nombre: 'albahaca',
  etiqueta: 'Albahaca',
  dibujo: (
    <g>
      <path d="M20 24V10M20 18l-6-4M20 15l6-4" stroke={V} strokeWidth="1.6" strokeLinecap="round" />
      <g fill={V}>
        <ellipse cx="20" cy="7" rx="3.2" ry="4" />
        <ellipse cx="12" cy="12" rx="4" ry="3" transform="rotate(-25 12 12)" />
        <ellipse cx="28" cy="10" rx="4" ry="3" transform="rotate(25 28 10)" />
        <ellipse cx="13" cy="19.5" rx="3.6" ry="2.6" transform="rotate(-15 13 19.5)" />
        <ellipse cx="27" cy="18" rx="3.6" ry="2.6" transform="rotate(15 27 18)" />
      </g>
    </g>
  ),
}
