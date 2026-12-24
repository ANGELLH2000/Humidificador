const V = 'var(--moray-verde)'
const FRUTO = 'var(--moray-temp-alta)'

export default {
  nombre: 'fresa',
  etiqueta: 'Fresa',
  dibujo: (
    <g>
      <g fill={V}>
        <path d="M20 23c-2-4-1-9 0-12 2 3 3 8 0 12z" />
        <path d="M19 23c-4-2-8-6-9-10 4 1 8 5 9 10z" />
        <path d="M21 23c4-2 8-6 9-10-4 1-8 5-9 10z" />
      </g>
      <path d="M11 22c-2 2-3 5-3 8M29 22c2 2 3 4 3 7" stroke={V} strokeWidth="1.3" strokeLinecap="round" fill="none" />
      <path d="M8 29c-2 0-3 2-2 4 1 2 2 2.5 2 2.5s1.5-1 2-3c0-2-1-3.5-2-3.5z" fill={FRUTO} />
      <path d="M32 28c-2 0-3 2-2 4 1 2 2 2.5 2 2.5s1.5-1 2-3c0-2-1-3.5-2-3.5z" fill={FRUTO} />
    </g>
  ),
}
