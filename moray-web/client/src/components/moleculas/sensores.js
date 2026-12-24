export const SENSORES = {
  temperatura: { etiqueta: 'Temperatura', unidad: ' °C' },
  humedad: { etiqueta: 'Humedad', unidad: ' %' },
  suelo: { etiqueta: 'Suelo', unidad: ' %' },
  agua: { etiqueta: 'Agua', unidad: ' %' },
  luz: { etiqueta: 'Luz', unidad: ' lux' },
  uv: { etiqueta: 'Índice UV', unidad: '' },
  ph: { etiqueta: 'pH', unidad: '' },
}

const ORDEN = Object.keys(SENSORES)

function claveDe(nombre) {
  const clave = nombre.normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim().toLowerCase()
  return clave === 'indice uv' ? 'uv' : clave
}

const medidos = (lectura) => Object.entries(lectura).filter(([, valor]) => Number.isFinite(valor))

export function valoresDe(lectura = {}) {
  return medidos(lectura)
    .map(([nombre, valor]) => ({ clave: claveDe(nombre), valor }))
    .filter(({ clave }) => ORDEN.includes(clave))
    .sort((a, b) => ORDEN.indexOf(a.clave) - ORDEN.indexOf(b.clave))
    .map(({ clave, valor }) => {
      const { etiqueta, unidad } = SENSORES[clave]
      const texto = `${valor}${unidad}`
      return { clave, valor, etiqueta, texto, resumen: clave === 'temperatura' || clave === 'humedad' ? texto : `${etiqueta} ${texto}` }
    })
}

export function adicionalesDe(lectura = {}) {
  return medidos(lectura).filter(([nombre]) => !ORDEN.includes(claveDe(nombre))).length
}
