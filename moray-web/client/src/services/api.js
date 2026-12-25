// Conexión con el servidor de Moray (moray-web/server).
// La dirección se da en VITE_API_URL (archivo .env del cliente). Al programar en la computadora,
// si no se da, se usa http://localhost:3000. En la web publicada sin VITE_API_URL no hay servidor:
// API_URL queda vacío y las pantallas lo avisan en vez de romperse.
const ENV = import.meta.env.VITE_API_URL
export const API_URL = (ENV ?? (import.meta.env.DEV ? 'http://localhost:3000' : '')).replace(/\/$/, '')
export const HAY_SERVIDOR = API_URL !== ''

const SIN_CONEXION = 'No hay conexión con el servidor de Moray.'

// Hace una petición y devuelve siempre { ok, ... }: nunca lanza un error a la pantalla.
async function pedir(ruta, { metodo = 'GET', datos, token } = {}) {
  if (!HAY_SERVIDOR) return { ok: false, sinServidor: true, mensaje: 'La web no está conectada a un servidor.' }
  try {
    const respuesta = await fetch(`${API_URL}${ruta}`, {
      method: metodo,
      headers: {
        ...(datos ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: datos ? JSON.stringify(datos) : undefined,
    })
    const json = await respuesta.json().catch(() => ({}))
    return { ok: respuesta.ok && json.ok !== false, ...json }
  } catch {
    return { ok: false, sinConexion: true, mensaje: SIN_CONEXION }
  }
}

export const ingresar = ({ correo, contrasena }) =>
  pedir('/api/auth/ingreso', { metodo: 'POST', datos: { correo, contrasena } })

export const registrar = ({ nombre, correo, contrasena }) =>
  pedir('/api/auth/registro', { metodo: 'POST', datos: { nombre, correo, contrasena } })

export const quienSoy = (token) => pedir('/api/auth/yo', { token })

export const listarAmbientes = (token) => pedir('/api/ambientes', { token })

export const crearAmbiente = ({ nombre }, token) =>
  pedir('/api/ambientes', { metodo: 'POST', datos: { nombre }, token })

export const renombrarAmbiente = (id, nombre, token) =>
  pedir(`/api/ambientes/${encodeURIComponent(id)}`, { metodo: 'PATCH', datos: { nombre }, token })

export const eliminarAmbiente = (id, token) =>
  pedir(`/api/ambientes/${encodeURIComponent(id)}`, { metodo: 'DELETE', token })

export const listarCentralesNuevas = (token) => pedir('/api/centrales/nuevas', { token })

export const asignarCentral = (id, ambienteId, token) =>
  pedir(`/api/centrales/${encodeURIComponent(id)}`, { metodo: 'PATCH', datos: { ambienteId }, token })

export const renombrarCentral = (id, nombre, token) =>
  pedir(`/api/centrales/${encodeURIComponent(id)}/nombre`, { metodo: 'PATCH', datos: { nombre }, token })

export const eliminarCentral = (id, token) =>
  pedir(`/api/centrales/${encodeURIComponent(id)}`, { metodo: 'DELETE', token })

export const editarMaceta = (centralId, nombre, datos, token) =>
  pedir(`/api/centrales/${encodeURIComponent(centralId)}/macetas/${encodeURIComponent(nombre)}`, { metodo: 'PATCH', datos, token })

export const listarTodasLasLecturas = (centralId, nombre, token) =>
  pedir(`/api/centrales/${encodeURIComponent(centralId)}/macetas/${encodeURIComponent(nombre)}/lecturas?todo=1`, { token })

export const generarCodigo = (token) => pedir('/api/dispositivos/codigo', { metodo: 'POST', token })

export const listarLecturasMaceta = (centralId, nombre, token, rango) =>
  pedir(`/api/centrales/${encodeURIComponent(centralId)}/macetas/${encodeURIComponent(nombre)}/lecturas${rango ? `?rango=${encodeURIComponent(rango)}` : ''}`, { token })

export const obtenerCuidados = (centralId, nombre, token) =>
  pedir(`/api/centrales/${encodeURIComponent(centralId)}/macetas/${encodeURIComponent(nombre)}/cuidados`, { token })

export const guardarCuidados = (centralId, nombre, datos, token) =>
  pedir(`/api/centrales/${encodeURIComponent(centralId)}/macetas/${encodeURIComponent(nombre)}/cuidados`, { metodo: 'PUT', datos, token })

export const listarAvisos = (token) => pedir('/api/avisos', { token })

export const listarFichas = (token) => pedir('/api/fichas', { token })

export const crearFicha = (datos, token) => pedir('/api/fichas', { metodo: 'POST', datos, token })

export const aplicarFicha = (centralId, nombre, ficha, token) =>
  pedir(`/api/centrales/${encodeURIComponent(centralId)}/macetas/${encodeURIComponent(nombre)}/ficha`, { metodo: 'POST', datos: { ficha }, token })

export const obtenerConsejo = (centralId, nombre, periodo, token) =>
  pedir(`/api/centrales/${encodeURIComponent(centralId)}/macetas/${encodeURIComponent(nombre)}/consejo?periodo=${encodeURIComponent(periodo)}`, { token })
