const LIBRERIA = 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1'
const MODELO = 'Xenova/multilingual-e5-small'

let preparado = null

async function preparar() {
  const { pipeline, env } = await import(LIBRERIA)
  env.allowLocalModels = false
  return pipeline('feature-extraction', MODELO, { dtype: 'q8' })
}

const pasaje = (ficha) => `passage: ${ficha.nombre}. ${ficha.descripcion} Luz: ${ficha.luz}. Humedad del aire: ${ficha.rangos.humedad.min} a ${ficha.rangos.humedad.max} %. Riego cada ${ficha.riego} días.`

export async function buscarPorDescripcion(consulta, fichas) {
  preparado ??= preparar()
  let extraer
  try {
    extraer = await preparado
  } catch (error) {
    preparado = null
    throw error
  }
  const salida = await extraer([`query: ${consulta}`, ...fichas.map(pasaje)], { pooling: 'mean', normalize: true })
  const [buscado, ...vectores] = salida.tolist()
  return fichas
    .map((ficha, i) => ({ id: ficha.id, puntaje: vectores[i].reduce((suma, valor, j) => suma + valor * buscado[j], 0) }))
    .sort((a, b) => b.puntaje - a.puntaje)
    .map(({ id }) => id)
}
