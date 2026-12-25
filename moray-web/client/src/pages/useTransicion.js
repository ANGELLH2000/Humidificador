import { useEffect, useRef, useState } from 'react'

const DURACION = 600

export default function useTransicion(destino) {
  const [actual, setActual] = useState(destino)
  const mostrado = useRef(destino)
  const meta = useRef(destino)
  const clave = destino.map((punto) => `${punto.x},${punto.y}`).join(' ')

  useEffect(() => {
    meta.current = destino
  })

  useEffect(() => {
    const desde = mostrado.current
    const hasta = meta.current
    const sinMovimiento = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    let cuadro
    let inicio
    const avanzar = (ahora) => {
      inicio ??= ahora
      const t = sinMovimiento || !desde.length ? 1 : Math.min(1, (ahora - inicio) / DURACION)
      const suave = 1 - (1 - t) ** 3
      mostrado.current = hasta.map((punto, i) => {
        const origen = desde[i] ?? desde.at(-1) ?? punto
        return { x: origen.x + (punto.x - origen.x) * suave, y: origen.y + (punto.y - origen.y) * suave }
      })
      setActual(mostrado.current)
      if (t < 1) cuadro = requestAnimationFrame(avanzar)
    }
    cuadro = requestAnimationFrame(avanzar)
    return () => cancelAnimationFrame(cuadro)
  }, [clave])

  return destino.map((punto, i) => ({ ...punto, ...(actual[i] ?? actual.at(-1)) }))
}
