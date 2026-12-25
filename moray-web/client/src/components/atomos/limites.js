// Límites de los átomos: un solo lugar para todos. La vitrina los muestra en cada ficha.
export const LIMITES = {
  Boton: { texto: 20 },
  LogoMoray: { alto: [24, 120] },
  Campo: { placeholder: 40 },
  Casilla: { etiqueta: 40 },
  PuntoEstado: { tamano: [6, 24] },
  IconoCentral: { tamano: [24, 96] },
  IconoOjo: { tamano: [16, 32] },
  IconoMaceta: { tamano: [24, 96] },
  Chip: { texto: 12 },
  EspacioLibre: { texto: 10, alto: [48, 160] },
  // moléculas
  CampoConEtiqueta: { etiqueta: 30, error: 60 },
  EstadoConexion: { enLinea: 5, sinDatos: 60 },   // minutos: hasta 5 en línea, hasta 60 sin datos recientes
  Maceta: { nombre: 12 },
  EncabezadoCentral: { nombre: 16 },
  AvisoPaso: { texto: 90 },
  // organismos
  Ambiente: { nombre: 24 },
  MenuLateral: { opciones: 6, texto: 14 },
  FormularioRegistro: { nombre: 30, contrasenaMinima: 8 },
}

// Macetas que acepta una central cuando ella no indica otra cantidad.
export const MAX_MACETAS = 6

// Umbrales de temperatura en °C para el Chip con temperatura: debajo de "baja" es frío,
// encima de "alta" es calor y entre los dos es templado.
export const UMBRALES_TEMPERATURA = { baja: 15, alta: 28 }

// Quita tildes y pasa a minúsculas: así "Genérica", "genérica" y "generica" son lo mismo.
export function normalizar(nombre) {
  return String(nombre).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
}

// Corta un texto largo y deja "…" al final. En desarrollo avisa en la consola.
export function recortar(texto, maximo, componente) {
  if (typeof texto !== 'string' || texto.length <= maximo) return texto
  if (import.meta.env.DEV) {
    console.warn(`${componente}: el texto "${texto}" pasa de ${maximo} letras y se recorta.`)
  }
  return texto.slice(0, maximo - 1).trimEnd() + '…'
}

// Mantiene un número dentro de su rango [mínimo, máximo].
export function acotar(valor, [minimo, maximo]) {
  return Math.min(maximo, Math.max(minimo, Number(valor) || minimo))
}
