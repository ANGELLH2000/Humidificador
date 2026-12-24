// Catálogo de plantas del átomo IconoMaceta.
// Cada planta es un archivo en esta carpeta (por ejemplo helecho.jsx) que exporta
// { nombre, etiqueta, dibujo }. Vite los encuentra solos: para sumar una planta basta con
// crear su archivo; no hay que tocar nada más. La vitrina la muestra sola.
const archivos = import.meta.glob('./*.jsx', { eager: true })

export const PLANTAS = Object.fromEntries(
  Object.values(archivos).map((m) => [m.default.nombre, m.default]),
)

// "generica" primero (es la de ejemplo) y luego por orden alfabético.
export const NOMBRES_PLANTAS = Object.keys(PLANTAS).sort((a, b) =>
  a === 'generica' ? -1 : b === 'generica' ? 1 : a.localeCompare(b, 'es'))

// La maceta es la misma para todas las plantas.
export const MACETA = <path d="M10 24h20l-1 3h-18zM11.5 27h17l-2 9h-13z" fill="var(--moray-color-maceta, var(--moray-verde))" />
