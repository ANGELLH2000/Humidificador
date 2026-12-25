import { POR_PLANTA, limpiarClave } from './cuidados.js'

export const MAX_FICHAS = 50
export const LUCES = {
  'sol directo': { texto: 'Sol directo', rango: [10000, 60000] },
  sol: { texto: 'Sol', rango: [10000, 60000] },
  'luz indirecta': { texto: 'Luz indirecta', rango: [2000, 15000] },
  'media sombra': { texto: 'Media sombra', rango: [2000, 15000] },
  sombra: { texto: 'Sombra', rango: [500, 10000] },
}

const BASE = [
  ['albahaca', 'Albahaca', 'Sol', 2, 'Hierba aromática de cocina. Le gusta el sol, el calor y la tierra siempre húmeda.'],
  ['aloe', 'Aloe', 'Sol', 14, 'Suculenta medicinal de hojas gruesas. Pide sol, poco riego y aire seco.'],
  ['cactus', 'Cactus', 'Sol directo', 14, 'Planta de desierto con espinas. Mucho sol, muy poca agua y aire seco.'],
  ['fresa', 'Fresa', 'Sol', 2, 'Planta frutal pequeña de frutos rojos. Clima fresco, sol y riego frecuente.'],
  ['girasol', 'Girasol', 'Sol directo', 2, 'Flor grande y amarilla que sigue al sol. Necesita mucha luz y buen riego.'],
  ['helecho', 'Helecho', 'Sombra', 2, 'Planta de hojas finas para interiores con sombra. Pide mucha humedad en el aire.'],
  ['monstera', 'Monstera', 'Luz indirecta', 7, 'Planta tropical de interior con hojas grandes y agujeros. Luz suave y humedad.'],
  ['orquidea', 'Orquídea', 'Luz indirecta', 7, 'Planta de flor delicada. Aire húmedo, luz suave y raíces que no se encharcan.'],
  ['poto', 'Poto', 'Media sombra', 7, 'Planta colgante muy resistente para interiores. Aguanta poca luz y algún olvido.'],
  ['sedum', 'Sedum', 'Sol', 14, 'Suculenta colgante de tallos largos con hojitas carnosas. Mucha luz y poco riego.'],
  ['suculenta', 'Suculenta', 'Sol', 10, 'Planta pequeña de hojas carnosas que guarda agua. Poco riego y mucha luz.'],
  ['syngonium', 'Syngonium', 'Luz indirecta', 7, 'Planta trepadora de interior con hojas en forma de flecha. Luz suave y aire húmedo.'],
  ['tomate', 'Tomate', 'Sol', 2, 'Hortaliza con frutos. Sol fuerte, calor templado y tierra húmeda.'],
]

const aRangos = (pares) => Object.fromEntries(Object.entries(pares).map(([sensor, [min, max]]) => [sensor, { min, max }]))

export const FICHAS_BASE = BASE.map(([id, nombre, luz, riego, descripcion]) => ({
  id,
  nombre,
  planta: id,
  propia: false,
  luz,
  riego,
  descripcion,
  icono: null,
  rangos: aRangos(POR_PLANTA[id]),
}))

export function svgSeguro(texto) {
  if (typeof texto !== 'string') return null
  let svg = texto.trim()
  if (svg.length > 8000 || !/^<svg[\s>]/i.test(svg) || !/<\/svg>$/i.test(svg)) return null
  if (/<\s*(script|foreignObject|image|iframe|use|style|a[\s>])|\son\w+\s*=|(href|src)\s*=|javascript:|<!|<\?|url\s*\(/i.test(svg)) return null
  if (!/\sxmlns\s*=/.test(svg)) svg = svg.replace(/^<svg/i, '<svg xmlns="http://www.w3.org/2000/svg"')
  return svg
}

function rangoValido(valor, minimo, maximo) {
  return Number.isFinite(valor?.min) && Number.isFinite(valor?.max) && valor.min < valor.max && valor.min >= minimo && valor.max <= maximo
}

export function validarFicha(cuerpo) {
  const nombre = typeof cuerpo?.nombre === 'string' ? cuerpo.nombre.trim().replace(/\s+/g, ' ') : ''
  if (nombre.length < 2 || nombre.length > 20) return { error: 'El nombre de la planta debe tener entre 2 y 20 letras.' }
  const clave = limpiarClave(nombre)
  if (clave === 'generica') return { error: 'Usa el nombre de la planta.' }
  const luz = LUCES[limpiarClave(typeof cuerpo.luz === 'string' ? cuerpo.luz.trim() : '')]
  if (!luz) return { error: 'La luz debe ser sol, luz indirecta, media sombra o sombra.' }
  const riego = cuerpo.riego
  if (!Number.isInteger(riego) || riego < 1 || riego > 90) return { error: 'El riego debe ser un número de días entre 1 y 90.' }
  const { temperatura, humedad, suelo } = cuerpo.rangos ?? {}
  if (!rangoValido(temperatura, -10, 60) || !rangoValido(humedad, 0, 100) || !rangoValido(suelo, 0, 100)) {
    return { error: 'Revisa los mínimos y máximos de temperatura, aire y suelo.' }
  }
  const limpio = ({ min, max }) => ({ min, max })
  const descripcion = typeof cuerpo.descripcion === 'string' ? cuerpo.descripcion.trim().slice(0, 200) : ''
  return {
    ficha: {
      clave,
      nombre,
      luz: luz.texto,
      riego,
      descripcion,
      icono: svgSeguro(cuerpo.icono),
      rangos: {
        temperatura: limpio(temperatura),
        humedad: limpio(humedad),
        suelo: limpio(suelo),
        luz: { min: luz.rango[0], max: luz.rango[1] },
      },
    },
  }
}

export function publicarFicha(documento) {
  const base = FICHAS_BASE.find((ficha) => ficha.id === documento.clave)
  return {
    id: documento.clave,
    nombre: documento.nombre,
    planta: base ? base.id : documento.nombre,
    propia: true,
    luz: documento.luz,
    riego: documento.riego,
    descripcion: documento.descripcion,
    icono: documento.icono,
    rangos: documento.rangos,
  }
}

export async function fichasDe(db, usuarioId) {
  const propias = await db.collection('fichas').find({ usuarioId }).sort({ nombre: 1 }).toArray()
  const claves = new Set(propias.map((ficha) => ficha.clave))
  return [...FICHAS_BASE.filter((ficha) => !claves.has(ficha.id)), ...propias.map(publicarFicha)]
    .sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'))
}
