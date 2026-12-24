const V = 'var(--moray-verde)'

export default {
  nombre: 'cactus',
  etiqueta: 'Cactus',
  dibujo: (
    <g fill={V}>
      <rect x="17" y="6" width="6" height="18" rx="3" />
      <path d="M17 17h-3.5a2.5 2.5 0 0 1-2.5-2.5V11a1.5 1.5 0 0 1 3 0v3h3z" />
      <path d="M23 14h3V9.5a1.5 1.5 0 0 1 3 0v4a3 3 0 0 1-3 3h-3z" />
    </g>
  ),
}
