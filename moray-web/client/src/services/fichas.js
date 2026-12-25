import { normalizar } from '../components/atomos/limites'

export const iconoUri = (svg) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`

export const fichaDe = (fichas, planta) => fichas.find((ficha) => ficha.id === normalizar(planta ?? ''))

export function resumenDe({ rangos }) {
  const { temperatura, humedad, suelo } = rangos
  return `${temperatura.min} a ${temperatura.max} °C · aire ${humedad.min} a ${humedad.max} % · suelo ${suelo.min} a ${suelo.max} %`
}

export const textoParaCopiar = (nombre) => `Busca en fuentes de jardinería los cuidados de la planta «${nombre || 'nombre de la planta'}». Responde solo así, sin explicaciones:
Temperatura: mín a máx en °C
Humedad del aire: mín a máx en %
Humedad del suelo: mín a máx en %
Luz: sol, luz indirecta, media sombra o sombra
Riego: cada cuántos días
Icono: un SVG de 48 × 48 (con viewBox y xmlns) de la planta en su maceta, plano, en verde oscuro #1B3D26, sin texto`

const NUMERO = '(-?\\d+(?:[.,]\\d+)?)'
const UNION = '\\s*(?:%|°\\s*C|°)?\\s*(?:a|-|–|—|hasta|y)\\s*'

function rango(texto, nombre) {
  const hallado = texto.match(new RegExp(`${nombre}[^\\d\\n-]*${NUMERO}${UNION}${NUMERO}`, 'i'))
  if (!hallado) return null
  const [min, max] = [hallado[1], hallado[2]].map((valor) => Number(valor.replace(',', '.')))
  return min < max ? { min, max } : null
}

export function svgDe(texto) {
  const svg = texto.match(/<svg[\s\S]*<\/svg>/i)?.[0]
  if (!svg || svg.length > 8000) return null
  if (/<\s*(script|foreignObject|image|iframe|use|style|a[\s>])|\son\w+\s*=|(href|src)\s*=|javascript:|<!|<\?|url\s*\(/i.test(svg)) return null
  return /\sxmlns\s*=/.test(svg) ? svg : svg.replace(/^<svg/i, '<svg xmlns="http://www.w3.org/2000/svg"')
}

export function leerRespuesta(respuesta) {
  const texto = respuesta.replace(/<svg[\s\S]*<\/svg>/i, '').replace(/[*`_]/g, '')
  const rangos = {
    temperatura: rango(texto, 'temperatura'),
    humedad: rango(texto, 'aire'),
    suelo: rango(texto, 'suelo'),
  }
  const luz = texto.match(/luz\s*:\s*(sol directo|luz indirecta|media sombra|semisombra|sombra|sol)/i)?.[1].toLowerCase()
  const riego = Number(texto.match(/riego[^\d\n]*(\d+)/i)?.[1])
  const faltan = [
    !rangos.temperatura && 'temperatura',
    !rangos.humedad && 'humedad del aire',
    !rangos.suelo && 'humedad del suelo',
    !luz && 'luz',
    !riego && 'riego',
  ].filter(Boolean)
  return { rangos, luz: luz === 'semisombra' ? 'media sombra' : luz, riego, icono: svgDe(respuesta), faltan }
}
