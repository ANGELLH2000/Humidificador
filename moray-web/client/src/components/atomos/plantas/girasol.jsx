const V = 'var(--moray-verde)'
const PETALO = 'var(--moray-temp-media)'

export default {
  nombre: 'girasol',
  etiqueta: 'Girasol',
  dibujo: (
    <g>
      <path d="M20 24V12" stroke={V} strokeWidth="2" strokeLinecap="round" />
      <path d="M20 20c-3-3-6-3-8-1 2 2 5 3 8 1zM20 17c3-3 6-3 8-1-2 2-5 3-8 1z" fill={V} />
      <g fill={PETALO}>
        {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
          <ellipse key={a} cx="20" cy="4" rx="2" ry="3.4" transform={`rotate(${a} 20 8)`} />
        ))}
      </g>
      <circle cx="20" cy="8" r="3.2" fill={V} />
    </g>
  ),
}
