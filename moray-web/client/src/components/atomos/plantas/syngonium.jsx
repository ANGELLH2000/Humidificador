const V = 'var(--moray-verde)'
const HOJA = 'M0 0L-4.8 3.8C-5.6 0-5.4-4.5-4.2-8.5C-3.2-12-1.4-15.5 0-18C1.4-15.5 3.2-12 4.2-8.5C5.4-4.5 5.6 0 4.8 3.8Z'
const FRANJA = 'M0-14.5L.45-10.6L2.1-11.4L.6-8.4L2.4-7L.65-5.2L.7-2L2.8 1.6L0-.4L-2.8 1.6L-.7-2L-.65-5.2L-2.4-7L-.6-8.4L-2.1-11.4L-.45-10.6Z'

export default {
  nombre: 'syngonium',
  etiqueta: 'Syngonium',
  dibujo: (
    <g>
      <path d="M20 25V18M19 24C18 22 16 20.5 13.5 19.5M21 24C22 22 24 20.5 26.5 19.5" stroke={V} strokeWidth="1.6" strokeLinecap="round" fill="none" />
      {['translate(13.5 19.5) rotate(-54) scale(.86)', 'translate(26.5 19.5) rotate(54) scale(.86)', 'translate(20 18)'].map((lugar) => (
        <g key={lugar} transform={lugar}>
          <path d={HOJA} fill={V} stroke="var(--moray-anden)" strokeWidth=".8" />
          <path d={FRANJA} fill="var(--moray-anden)" />
        </g>
      ))}
    </g>
  ),
}
