const V = 'var(--moray-verde)'

export default {
  nombre: 'tomate',
  etiqueta: 'Tomate',
  dibujo: (
    <g>
      <path d="M20 24V7M20 14l-6-4M20 11l5-3" stroke={V} strokeWidth="2" strokeLinecap="round" fill="none" />
      <ellipse cx="13" cy="9" rx="3.4" ry="1.8" fill={V} transform="rotate(30 13 9)" />
      <ellipse cx="26" cy="7" rx="3.2" ry="1.7" fill={V} transform="rotate(-25 26 7)" />
      <circle cx="14" cy="17" r="3.3" fill="var(--moray-temp-alta)" />
      <circle cx="25" cy="16" r="3" fill="var(--moray-temp-alta)" />
      <circle cx="21.5" cy="20.5" r="2.6" fill="var(--moray-temp-alta)" />
    </g>
  ),
}
