import { SENSORES, valoresDe } from '../components/moleculas/sensores'

const dos = (numero) => String(numero).padStart(2, '0')

function fechaYHora(fecha) {
  const valor = new Date(fecha)
  return [
    `${valor.getFullYear()}-${dos(valor.getMonth() + 1)}-${dos(valor.getDate())}`,
    `${dos(valor.getHours())}:${dos(valor.getMinutes())}:${dos(valor.getSeconds())}`,
  ]
}

export function armarCsv(lecturas) {
  const claves = [...new Set(lecturas.flatMap((lectura) => valoresDe(lectura).map((medicion) => medicion.clave)))]
  const titulos = ['Fecha', 'Hora', ...claves.map((clave) => {
    const { etiqueta, unidad } = SENSORES[clave]
    return unidad.trim() ? `${etiqueta} (${unidad.trim()})` : etiqueta
  })]
  const filas = lecturas.map((lectura) => {
    const valores = Object.fromEntries(valoresDe(lectura).map((medicion) => [medicion.clave, medicion.valor]))
    return [...fechaYHora(lectura.fecha), ...claves.map((clave) => valores[clave] ?? '')]
  })
  return [titulos, ...filas].map((fila) => fila.join(',')).join('\r\n')
}

export function descargarCsv(nombre, lecturas) {
  const archivo = new Blob(['\uFEFF', armarCsv(lecturas)], { type: 'text/csv;charset=utf-8' })
  const direccion = URL.createObjectURL(archivo)
  const enlace = document.createElement('a')
  enlace.href = direccion
  enlace.download = `${nombre.replace(/[\\/:*?"<>|]/g, '-')}.csv`
  document.body.appendChild(enlace)
  enlace.click()
  enlace.remove()
  setTimeout(() => URL.revokeObjectURL(direccion), 1000)
}
