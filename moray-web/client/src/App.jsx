import { useEffect, useState } from 'react'
import { LogoMoray } from './components/atomos'
import Ingreso from './pages/Ingreso'
import Registro from './pages/Registro'
import Inicio from './pages/Inicio'
import { HAY_SERVIDOR, ingresar, registrar, quienSoy } from './services/api'
import { guardarSesion, leerSesion, borrarSesion } from './services/sesion'

// Web principal de Moray. La primera pantalla es el ingreso (Ingreso); desde ahí se crea una cuenta
// (Registro) o se entra al inicio (Inicio). Las tres páginas se arman con las piezas de la vitrina.
// La dirección #registro abre directo la pantalla para crear cuenta.

const AVISO_SIN_SERVIDOR = {
  titulo: 'Vista de muestra:',
  texto: 'esta web aún no está conectada al servidor de Moray, así que no se puede entrar.',
  accion: 'Ver un ejemplo',
}
const PRONTO_GOOGLE = { titulo: 'Pronto:', texto: 'entrar con tu cuenta de Google llega en la siguiente etapa.' }
const PRONTO_OLVIDO = { titulo: 'Pronto:', texto: 'recuperar la contraseña llega en una siguiente etapa.' }

const pantallaDeLaDireccion = () => (window.location.hash === '#registro' ? 'registro' : 'ingreso')

export default function App() {
  const sesionGuardada = HAY_SERVIDOR ? leerSesion() : null
  const [pantalla, setPantalla] = useState(sesionGuardada ? 'cargando' : pantallaDeLaDireccion())
  const [usuario, setUsuario] = useState(null)
  const [error, setError] = useState('')
  const [cargando, setCargando] = useState(false)
  const [aviso, setAviso] = useState(null)

  // Si hay una sesión guardada, el servidor confirma que sigue valiendo antes de abrir el inicio.
  useEffect(() => {
    if (!sesionGuardada) return
    quienSoy(sesionGuardada.token).then((r) => {
      if (r.ok) {
        setUsuario(sesionGuardada.usuario)
        setPantalla('inicio')
      } else {
        if (!r.sinConexion) borrarSesion()
        setError(r.sinConexion ? r.mensaje : '')
        setPantalla('ingreso')
      }
    })
    // Solo al abrir la web.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    const alCambiar = () => {
      setPantalla((p) => (p === 'inicio' || p === 'cargando' ? p : pantallaDeLaDireccion()))
      setError('')
      setAviso(null)
    }
    window.addEventListener('hashchange', alCambiar)
    return () => window.removeEventListener('hashchange', alCambiar)
  }, [])

  const irA = (destino) => {
    setError('')
    setAviso(null)
    window.location.hash = destino === 'registro' ? 'registro' : ''
    setPantalla(destino)
  }

  const entrar = async ({ correo, contrasena, recordar }) => {
    setError('')
    setCargando(true)
    const r = await ingresar({ correo, contrasena })
    setCargando(false)
    if (!r.ok) return setError(r.mensaje || 'No se pudo entrar.')
    guardarSesion({ token: r.token, usuario: r.usuario }, recordar)
    setUsuario(r.usuario)
    setPantalla('inicio')
  }

  const crearCuenta = async (datos) => {
    setError('')
    setCargando(true)
    const r = await registrar(datos)
    setCargando(false)
    if (!r.ok) return setError(r.mensaje || 'No se pudo crear la cuenta.')
    guardarSesion({ token: r.token, usuario: r.usuario }, true)
    setUsuario(r.usuario)
    window.location.hash = ''
    setPantalla('inicio')
  }

  const salir = () => {
    borrarSesion()
    setUsuario(null)
    irA('ingreso')
  }

  // Sin servidor el aviso de muestra se queda arriba; su botón abre un inicio con datos de ejemplo.
  const avisoActual = aviso ?? (HAY_SERVIDOR ? null : { ...AVISO_SIN_SERVIDOR, onClick: () => setPantalla('inicio') })

  if (pantalla === 'cargando') {
    return (
      <main style={{ minHeight: '100vh', display: 'grid', placeItems: 'center' }} aria-busy="true">
        <LogoMoray alto={56} />
      </main>
    )
  }
  if (pantalla === 'inicio') {
    return <Inicio usuario={usuario} onSalir={salir} />
  }
  if (pantalla === 'registro') {
    return (
      <Registro aviso={avisoActual} error={error} cargando={cargando}
        onRegistrar={HAY_SERVIDOR ? crearCuenta : () => setError('No hay conexión con el servidor de Moray.')}
        onIrIngreso={() => irA('ingreso')} />
    )
  }
  return (
    <Ingreso aviso={avisoActual} error={error} cargando={cargando}
      onEntrar={HAY_SERVIDOR ? entrar : () => setError('No hay conexión con el servidor de Moray.')}
      onGoogle={() => setAviso(PRONTO_GOOGLE)}
      onOlvido={() => setAviso(PRONTO_OLVIDO)}
      onCrearCuenta={() => irA('registro')} />
  )
}
