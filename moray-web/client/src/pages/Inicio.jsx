import { useEffect, useState } from 'react'
import { matchPath, useLocation, useNavigate } from 'react-router'
import { Boton, IconoMaceta } from '../components/atomos'
import { AvisoPaso } from '../components/moleculas'
import { MAX_MACETAS } from '../components/atomos/limites'
import {
  Ambiente,
  FormularioAmbiente,
  FormularioCentral,
  FormularioEliminarAmbiente,
  FormularioNombreAmbiente,
  FormularioMaceta,
  TarjetaCentral,
} from '../components/organismos'
import { PlantillaPanel } from '../components/plantillas'
import { IconosPropios } from '../components/atomos/iconosPropios'
import { iconoUri } from '../services/fichas'
import Plantas from './Plantas'
import { crearAmbiente as guardarAmbiente, listarAmbientes, listarAvisos, renombrarCentral, eliminarCentral, renombrarAmbiente, eliminarAmbiente, editarMaceta, listarFichas, crearFicha, aplicarFicha } from '../services/api'
import { leerSesion } from '../services/sesion'
import Avisos from './Avisos'
import DetalleCentral from './DetalleCentral'
import DetalleMaceta from './DetalleMaceta'
import styles from './Inicio.module.css'

const AMBIENTES = [
  {
    nombre: 'Piso 1',
    centrales: [
      {
        nombre: 'Central 1',
        minutos: 1,
        macetas: [
          { nombre: 'Monstera', planta: 'monstera', estado: 'atencion', conectado: 'Sensores de suelo y aire', suelo: '21 %', aire: '55 %', agua: '—', notas: ['La tierra está seca: toca regar hoy.', 'La tierra bajó a 25 % ayer.', 'El aire está en 55 %.', 'Último riego hace 5 días.', 'Sensores conectados.'] },
          { nombre: 'Orquídea', planta: 'orquidea', estado: 'atencion', conectado: 'Humidificador y sensores', suelo: '39 %', aire: '64 %', agua: '12 %', notas: ['Al depósito le queda poca agua.', 'Niebla encendida hace 1 h.', 'El aire subió a 64 %.'] },
          { nombre: 'Helecho', planta: 'helecho', estado: 'bien', conectado: 'Humidificador y sensores', suelo: '48 %', aire: '71 %', agua: '62 %', nota: 'Niebla 10 min cada hora.' },
          { nombre: 'Albahaca', planta: 'generica', estado: 'bien', conectado: 'Sensores y luz', suelo: '44 %', aire: '58 %', agua: '—', nota: 'Recibió 6 h de luz hoy.' },
          { nombre: 'Cactus', planta: 'cactus', estado: 'bien', conectado: 'Sensor de suelo', suelo: '12 %', aire: '—', agua: '—', nota: 'Seco, como le gusta.' },
          { nombre: 'Peperomia', planta: 'generica', estado: 'bien', conectado: 'Sensor de suelo', suelo: '41 %', aire: '—', agua: '—', nota: 'Sin novedades.' },
        ],
      },
    ],
  },
]

const MENU_CON_SALIR = [
  { id: 'ambientes', texto: 'Ambientes' },
  { id: 'avisos', texto: 'Avisos' },
  { id: 'plantas', texto: 'Plantas' },
  { id: 'salir', texto: 'Salir' },
]

export default function Inicio({ ambientes = AMBIENTES, alto, usuario, onSalir }) {
  const [ventana, setVentana] = useState(null)
  const { pathname } = useLocation()
  const navegar = useNavigate()
  const [ambienteParaCentral, setAmbienteParaCentral] = useState(null)
  const [ambienteElegido, setAmbienteElegido] = useState(null)
  const [ambientesActuales, setAmbientesActuales] = useState(() => usuario ? [] : ambientes)
  const [cargandoAmbientes, setCargandoAmbientes] = useState(Boolean(usuario))
  const [errorAmbientes, setErrorAmbientes] = useState('')
  const [avisos, setAvisos] = useState([])
  const [cargandoAvisos, setCargandoAvisos] = useState(Boolean(usuario))
  const [errorAvisos, setErrorAvisos] = useState('')

  useEffect(() => {
    let vigente = true
    setAvisos([])
    setErrorAvisos('')
    const token = usuario ? leerSesion()?.token : null
    if (!token) {
      setCargandoAvisos(false)
      return () => {
        vigente = false
      }
    }

    setCargandoAvisos(true)
    let primera = true
    const cargar = () => listarAvisos(token).then((resultado) => {
      if (!vigente) return
      if (resultado.ok) {
        setAvisos(resultado.avisos ?? [])
        setErrorAvisos('')
      } else if (primera) {
        setErrorAvisos(resultado.mensaje || 'No se pudieron cargar los avisos.')
      }
      primera = false
      setCargandoAvisos(false)
    })
    cargar()
    const intervalo = setInterval(cargar, 15000)
    return () => {
      vigente = false
      clearInterval(intervalo)
    }
  }, [usuario])

  const [fichas, setFichas] = useState([])
  const [cargandoFichas, setCargandoFichas] = useState(Boolean(usuario))
  const [errorFichas, setErrorFichas] = useState('')
  const [abrirNuevaFicha, setAbrirNuevaFicha] = useState(false)

  useEffect(() => {
    let vigente = true
    setFichas([])
    setErrorFichas('')
    const token = usuario ? leerSesion()?.token : null
    if (!token) {
      setCargandoFichas(false)
      return () => {
        vigente = false
      }
    }

    setCargandoFichas(true)
    listarFichas(token).then((resultado) => {
      if (!vigente) return
      if (resultado.ok) {
        setFichas(resultado.fichas ?? [])
      } else {
        setErrorFichas(resultado.mensaje || 'No se pudieron cargar las fichas.')
      }
      setCargandoFichas(false)
    })
    return () => {
      vigente = false
    }
  }, [usuario])

  async function guardarFicha(datos) {
    const token = usuario ? leerSesion()?.token : null
    if (!token) {
      return { ok: false, mensaje: 'Inicia sesión para crear una ficha.' }
    }
    const resultado = await crearFicha(datos, token)
    if (resultado.ok) {
      const respuesta = await listarFichas(token)
      if (respuesta.ok) {
        setFichas(respuesta.fichas ?? [])
        setErrorFichas('')
      }
    }
    return resultado
  }

  const iconos = Object.fromEntries(fichas.filter((ficha) => ficha.icono).map((ficha) => [ficha.id, iconoUri(ficha.icono)]))
  const conIconos = (contenido) => <IconosPropios.Provider value={iconos}>{contenido}</IconosPropios.Provider>

  const menu = MENU_CON_SALIR.map((opcion) => opcion.id === 'avisos' ? { ...opcion, contador: avisos.length } : opcion)

  useEffect(() => {
    let vigente = true
    if (!usuario) {
      setAmbientesActuales(ambientes)
      setCargandoAmbientes(false)
      setErrorAmbientes('')
      return () => {
        vigente = false
      }
    }

    setAmbientesActuales([])
    setCargandoAmbientes(true)
    setErrorAmbientes('')
    const token = leerSesion()?.token
    if (!token) {
      setErrorAmbientes('No se encontró una sesión válida. Vuelve a ingresar.')
      setCargandoAmbientes(false)
      return () => {
        vigente = false
      }
    }

    listarAmbientes(token).then((resultado) => {
      if (!vigente) return
      if (resultado.ok) {
        setAmbientesActuales(resultado.ambientes ?? [])
      } else {
        setErrorAmbientes(resultado.mensaje || 'No se pudieron cargar tus ambientes.')
      }
      setCargandoAmbientes(false)
    })

    const intervalo = setInterval(() => {
      listarAmbientes(token).then((resultado) => {
        if (!vigente || !resultado.ok) return
        setAmbientesActuales(resultado.ambientes ?? [])
        setErrorAmbientes('')
      })
    }, 15000)

    return () => {
      vigente = false
      clearInterval(intervalo)
    }
  }, [usuario, ambientes])

  async function crearAmbiente(nombre) {
    if (!usuario) {
      return { ok: false, mensaje: 'Inicia sesión para guardar un ambiente.' }
    }
    const token = leerSesion()?.token
    if (!token) {
      return { ok: false, mensaje: 'No se encontró una sesión válida. Vuelve a ingresar.' }
    }
    const resultado = await guardarAmbiente({ nombre }, token)
    if (resultado.ok && resultado.ambiente) {
      setAmbientesActuales((actuales) => [...actuales, resultado.ambiente])
    }
    return resultado
  }

  async function editarAmbiente(nombre) {
    const token = leerSesion()?.token
    if (!token) {
      return { ok: false, mensaje: 'No se encontró una sesión válida. Vuelve a ingresar.' }
    }
    const id = ambienteElegido.id
    const resultado = await renombrarAmbiente(id, nombre, token)
    if (resultado.ok) {
      setAmbientesActuales((actuales) => actuales.map((ambiente) => ambiente.id === id ? { ...ambiente, nombre } : ambiente))
    }
    return resultado
  }

  async function borrarAmbiente() {
    const token = leerSesion()?.token
    if (!token) {
      return { ok: false, mensaje: 'No se encontró una sesión válida. Vuelve a ingresar.' }
    }
    const id = ambienteElegido.id
    const resultado = await eliminarAmbiente(id, token)
    if (resultado.ok) {
      setAmbientesActuales((actuales) => actuales.filter((ambiente) => ambiente.id !== id))
    }
    return resultado
  }

  async function centralAsignada(central, ambienteId) {
    setAmbientesActuales((actuales) => actuales.map((ambiente) => ambiente.id === ambienteId
      ? { ...ambiente, centrales: [...(ambiente.centrales ?? []), { ...central, minutos: 0, macetas: central.macetas ?? [] }] }
      : ambiente))
    const respuesta = await listarAmbientes(leerSesion()?.token)
    if (respuesta.ok) setAmbientesActuales(respuesta.ambientes ?? [])
  }

  const primeraCentral = ambientesActuales[0]?.centrales?.[0]
  const espaciosLibres = primeraCentral
    ? Math.max(0, (primeraCentral.capacidad ?? MAX_MACETAS) - primeraCentral.macetas.length)
    : 0

  const ruta = matchPath('/central/:centralId/maceta/:maceta', pathname) ?? matchPath('/central/:centralId', pathname)
  const centralAbierta = ruta
    ? ambientesActuales
      .flatMap((ambiente) => (ambiente.centrales ?? []).map((central) => ({ ambiente: ambiente.nombre, central })))
      .find(({ central }) => String(central.id ?? central.nombre) === ruta.params.centralId)
    : undefined
  const macetaAbierta = ruta?.params.maceta
    ? centralAbierta?.central.macetas?.find((maceta) => maceta.nombre === ruta.params.maceta)
    : undefined
  const rutaCentral = (central) => `/central/${encodeURIComponent(central.id ?? central.nombre)}`

  async function renombrar(nombre) {
    const token = leerSesion()?.token
    if (!token) {
      return { ok: false, mensaje: 'No se encontró una sesión válida. Vuelve a ingresar.' }
    }
    const id = centralAbierta.central.id
    const resultado = await renombrarCentral(id, nombre, token)
    if (resultado.ok) {
      setAmbientesActuales((actuales) => actuales.map((ambiente) => ({
        ...ambiente,
        centrales: (ambiente.centrales ?? []).map((central) => central.id === id ? { ...central, nombre } : central),
      })))
    }
    return resultado
  }

  async function eliminar() {
    const token = leerSesion()?.token
    if (!token) {
      return { ok: false, mensaje: 'No se encontró una sesión válida. Vuelve a ingresar.' }
    }
    const id = centralAbierta.central.id
    const resultado = await eliminarCentral(id, token)
    if (resultado.ok) {
      setAmbientesActuales((actuales) => actuales.map((ambiente) => ({
        ...ambiente,
        centrales: (ambiente.centrales ?? []).filter((central) => central.id !== id),
      })))
      navegar('/')
    }
    return resultado
  }

  async function cambiarMaceta(nombreAnterior, cambios) {
    const token = leerSesion()?.token
    if (!token) {
      return { ok: false, mensaje: 'No se encontró una sesión válida. Vuelve a ingresar.' }
    }
    const id = centralAbierta.central.id
    const { ficha, ...datos } = cambios
    if (ficha) {
      const repetida = centralAbierta.central.macetas.some((maceta) => maceta.nombre !== nombreAnterior && maceta.nombre.toLowerCase() === datos.nombre.toLowerCase())
      if (repetida) {
        return { ok: false, mensaje: 'Ya hay una maceta con ese nombre en esta central.' }
      }
      const aplicada = await aplicarFicha(id, nombreAnterior, ficha, token)
      if (!aplicada.ok) return aplicada
    }
    const resultado = await editarMaceta(id, nombreAnterior, datos, token)
    if (resultado.ok) {
      setAmbientesActuales((actuales) => actuales.map((ambiente) => ({
        ...ambiente,
        centrales: (ambiente.centrales ?? []).map((central) => central.id === id
          ? { ...central, macetas: central.macetas.map((maceta) => maceta.nombre === nombreAnterior ? { ...maceta, ...datos } : maceta) }
          : central),
      })))
    }
    return resultado
  }

  function elegirMenu(id) {
    if (id === 'ambientes') navegar('/')
    if (id === 'avisos') navegar('/avisos')
    if (id === 'plantas') navegar('/plantas')
    if (id === 'salir') onSalir?.()
  }

  if (matchPath('/plantas', pathname)) {
    return conIconos(
      <Plantas
        fichas={fichas}
        cargando={cargandoFichas}
        error={errorFichas}
        abrirNueva={abrirNuevaFicha}
        menuOpciones={menu}
        onMenu={elegirMenu}
        alto={alto}
        onCrear={guardarFicha}
        onCerrarNueva={() => setAbrirNuevaFicha(false)}
      />
    )
  }

  if (matchPath('/avisos', pathname)) {
    return conIconos(
      <Avisos
        avisos={avisos}
        cargando={cargandoAvisos}
        error={errorAvisos}
        menuOpciones={menu}
        onMenu={elegirMenu}
        alto={alto}
        onVerCentral={(aviso) => navegar(`/central/${encodeURIComponent(aviso.centralId)}`)}
        onVerMaceta={(aviso) => navegar(`/central/${encodeURIComponent(aviso.centralId)}/maceta/${encodeURIComponent(aviso.maceta)}`)}
      />
    )
  }

  if (centralAbierta && macetaAbierta) {
    return conIconos(
      <DetalleMaceta
        ambiente={centralAbierta.ambiente}
        central={centralAbierta.central}
        maceta={macetaAbierta}
        token={usuario ? leerSesion()?.token : undefined}
        menuOpciones={menu}
        onMenu={elegirMenu}
        alto={alto}
        onVolverCentral={() => navegar(rutaCentral(centralAbierta.central))}
        onVolverAmbientes={() => navegar('/')}
      />
    )
  }

  if (centralAbierta) {
    return conIconos(
      <DetalleCentral
        ambiente={centralAbierta.ambiente}
        central={centralAbierta.central}
        menuOpciones={menu}
        onMenu={elegirMenu}
        alto={alto}
        onVolver={() => navegar('/')}
        onRenombrar={usuario && centralAbierta.central.id ? renombrar : undefined}
        onEliminar={usuario && centralAbierta.central.id ? eliminar : undefined}
        onEditarMaceta={usuario && centralAbierta.central.id ? cambiarMaceta : undefined}
        onAbrirMaceta={(maceta) => navegar(`${rutaCentral(centralAbierta.central)}/maceta/${encodeURIComponent(maceta.nombre)}`)}
        fichas={fichas}
        onNuevaFicha={usuario ? () => {
          setAbrirNuevaFicha(true)
          navegar('/plantas')
        } : undefined}
      />
    )
  }

  const subtitulo = ambientesActuales.length
    ? usuario?.nombre
      ? `Hola, ${usuario.nombre}`
      : 'Tu primera central ya está conectada'
    : 'Bienvenido a Moray'

  return conIconos(
    <>
      <PlantillaPanel
        menuActivo="ambientes"
        menuOpciones={menu}
        onMenu={elegirMenu}
        subtitulo={subtitulo}
        titulo="Tus ambientes"
        alto={alto}
        accion={
          ambientesActuales.length > 0 ? (
            <Boton onClick={() => setVentana('ambiente')}>+ Agregar ambiente</Boton>
          ) : undefined
        }
      >
        {cargandoAmbientes ? (
          <div className={styles.filaCompleta} role="status" aria-busy="true">
            Cargando tus ambientes...
          </div>
        ) : errorAmbientes ? (
          <div className={styles.filaCompleta} role="alert">{errorAmbientes}</div>
        ) : ambientesActuales.length === 0 ? (
          <section className={`${styles.filaCompleta} ${styles.bienvenida}`}>
            <div className={styles.iconoPlanta}>
              <IconoMaceta planta="generica" tamano={48} animado={false} />
            </div>

            <h2 className={styles.tituloBienvenida}>
              Todavía no tienes ningún ambiente
            </h2>

            <p className={styles.descripcion}>
              Un ambiente es un lugar de tu casa, como tu cuarto o la sala. Ahí
              conectas una central y ella cuida hasta 6 macetas.
            </p>

            <div className={styles.pasos}>
              <div className={styles.paso}>
                <span className={styles.numero}>1</span>
                <p>
                  <strong>Crea un ambiente</strong>
                  <span>Ponle el nombre del lugar.</span>
                </p>
              </div>

              <div className={styles.paso}>
                <span className={styles.numero}>2</span>
                <p>
                  <strong>Conecta tu central</strong>
                  <span>Enchúfala y presiona su botón.</span>
                </p>
              </div>

              <div className={styles.paso}>
                <span className={styles.numero}>3</span>
                <p>
                  <strong>Agrega tus macetas</strong>
                  <span>Tantas como acepte tu central.</span>
                </p>
              </div>
            </div>

            <div className={styles.botonCrear}>
              <Boton onClick={() => setVentana('ambiente')}>+ Crear ambiente</Boton>
            </div>
          </section>
        ) : (
          <>
            {primeraCentral && espaciosLibres > 0 && (
              <div className={styles.filaCompleta}>
                <AvisoPaso
                  titulo="Recomendación:"
                  texto={`agrega tus macetas a la ${primeraCentral.nombre}. Le quedan ${espaciosLibres} espacios.`}
                  
                />
              </div>
            )}

            {ambientesActuales.map((ambiente) => {
              const centrales = ambiente.centrales ?? []
              const totalMacetas = centrales.reduce(
                (total, central) => total + (central.macetas?.length ?? 0),
                0,
              )
              const cantidadCentrales = centrales.length
              const resumen = `${cantidadCentrales} ${
                cantidadCentrales === 1 ? 'central' : 'centrales'
              } · ${totalMacetas} ${totalMacetas === 1 ? 'maceta' : 'macetas'}`

              return (
                <div className={styles.filaCompleta} key={ambiente.id ?? ambiente.nombre}>
                  <Ambiente
                    nombre={ambiente.nombre}
                    resumen={resumen}
                    onEditar={usuario && ambiente.id ? () => {
                      setAmbienteElegido(ambiente)
                      setVentana('editarAmbiente')
                    } : undefined}
                    onEliminar={usuario && ambiente.id ? () => {
                      setAmbienteElegido(ambiente)
                      setVentana('eliminarAmbiente')
                    } : undefined}
                    onAgregarCentral={() => {
                      setAmbienteParaCentral(ambiente)
                      setVentana('central')
                    }}
                  >
                    {centrales.map((central) => (
                      <TarjetaCentral
                        key={central.id ?? central.nombre}
                        nombre={central.nombre}
                        minutos={central.minutos}
                        macetas={central.macetas}
                        capacidad={central.capacidad}
                        onEntrar={() => navegar(rutaCentral(central))}
                      />
                    ))}
                  </Ambiente>
                </div>
              )
            })}
          </>
        )}
      </PlantillaPanel>

      {ventana === 'ambiente' && <FormularioAmbiente onClose={() => setVentana(null)} onCrear={crearAmbiente} />}
      {ventana === 'central' && (
        <FormularioCentral
          ambientes={ambientesActuales}
          ambienteInicialId={ambienteParaCentral?.id}
          token={leerSesion()?.token}
          onAsignada={centralAsignada}
          onClose={() => setVentana(null)}
          onAgregarAmbiente={() => setVentana('ambiente')}
        />
      )}
      {ventana === 'editarAmbiente' && (
        <FormularioNombreAmbiente nombreActual={ambienteElegido.nombre} onClose={() => setVentana(null)} onGuardar={editarAmbiente} />
      )}
      {ventana === 'eliminarAmbiente' && (
        <FormularioEliminarAmbiente nombre={ambienteElegido.nombre} onClose={() => setVentana(null)} onEliminar={borrarAmbiente} />
      )}
      {ventana === 'maceta' && <FormularioMaceta onClose={() => setVentana(null)} />}
    </>
  )
}
