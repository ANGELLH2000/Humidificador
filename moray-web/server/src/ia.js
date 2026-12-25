const DIRECCION = 'https://router.huggingface.co/v1/chat/completions'
const MODELO = 'meta-llama/Llama-3.1-8B-Instruct:cheapest'
const VIGENCIA = 3 * 3600000
const VIGENCIA_FALLO = 10 * 60000
const MAX_GUARDADAS = 500
const guardadas = new Map()

async function pedir(hechos) {
  const respuesta = await fetch(DIRECCION, {
    method: 'POST',
    headers: { Authorization: `Bearer ${process.env.HF_TOKEN}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: process.env.HF_MODELO || MODELO,
      max_tokens: 180,
      temperature: 0.4,
      messages: [
        {
          role: 'system',
          content: 'Eres un asistente de jardinería. Escribe en español sencillo una recomendación de 2 o 3 frases, como máximo 55 palabras. Usa solo los datos que recibes, no inventes cifras, horas ni hechos. No uses listas ni emojis. No digas que se encendió o se regó algo.',
        },
        { role: 'user', content: JSON.stringify(hechos) },
      ],
    }),
    signal: AbortSignal.timeout(12000),
  })
  if (!respuesta.ok) throw new Error(`Hugging Face respondió ${respuesta.status}`)
  const datos = await respuesta.json()
  const texto = datos.choices?.[0]?.message?.content?.trim()
  if (!texto || texto.length > 600) throw new Error('Respuesta de Hugging Face no válida')
  return texto
}

export async function redactarConIA(clave, hechos) {
  if (!process.env.HF_TOKEN) return null
  const previa = guardadas.get(clave)
  if (previa && previa.hasta > Date.now()) return previa.texto
  let texto = null
  try {
    texto = await pedir(hechos)
  } catch (error) {
    console.error(error.message)
  }
  if (guardadas.size >= MAX_GUARDADAS) guardadas.clear()
  guardadas.set(clave, { texto, hasta: Date.now() + (texto ? VIGENCIA : VIGENCIA_FALLO) })
  return texto
}
