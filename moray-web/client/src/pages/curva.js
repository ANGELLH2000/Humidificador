const MAXIMO = 40

export function agrupar(puntos) {
  if (puntos.length <= MAXIMO) return puntos
  return Array.from({ length: MAXIMO }, (_, i) => {
    const grupo = puntos.slice(Math.floor((i * puntos.length) / MAXIMO), Math.floor(((i + 1) * puntos.length) / MAXIMO))
    const promedio = grupo.reduce((suma, punto) => suma + punto.valor, 0) / grupo.length
    return { valor: Number(promedio.toFixed(1)), fecha: grupo.at(-1).fecha, indice: i, promedio: grupo.length > 1 }
  })
}

export function trazarCurva(puntos) {
  const pendientes = puntos.slice(1).map((punto, i) => (punto.y - puntos[i].y) / (punto.x - puntos[i].x || 1))
  const tangentes = puntos.map((_, i) => {
    const antes = pendientes[i - 1] ?? pendientes[i]
    const despues = pendientes[i] ?? pendientes[i - 1]
    return antes * despues <= 0 ? 0 : (2 * antes * despues) / (antes + despues)
  })
  return puntos.reduce((trazo, punto, i) => {
    if (i === 0) return `M${punto.x},${punto.y}`
    const previo = puntos[i - 1]
    const paso = (punto.x - previo.x) / 3
    return `${trazo} C${previo.x + paso},${previo.y + tangentes[i - 1] * paso} ${punto.x - paso},${punto.y - tangentes[i] * paso} ${punto.x},${punto.y}`
  }, '')
}
