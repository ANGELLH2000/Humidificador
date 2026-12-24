// Guarda la sesión (token del servidor y datos del usuario) en el navegador.
// Con «Recordarme» va a localStorage y sigue después de cerrar el navegador;
// sin él va a sessionStorage y se borra al cerrar la pestaña.
const CLAVE = 'moray.sesion'

export function guardarSesion(sesion, recordar) {
  borrarSesion()
  ;(recordar ? localStorage : sessionStorage).setItem(CLAVE, JSON.stringify(sesion))
}

export function leerSesion() {
  const texto = localStorage.getItem(CLAVE) ?? sessionStorage.getItem(CLAVE)
  try {
    return texto ? JSON.parse(texto) : null
  } catch {
    return null
  }
}

export function borrarSesion() {
  localStorage.removeItem(CLAVE)
  sessionStorage.removeItem(CLAVE)
}
