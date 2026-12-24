import { useEffect, useState } from 'react'
import { Boton, Campo, Casilla, PuntoEstado, IconoCentral, IconoMaceta, Chip, EspacioLibre, LogoMoray, IconoOjo } from '../components/atomos'
import { NOMBRES_PLANTAS, PLANTAS } from '../components/atomos/plantas'
import { CampoConEtiqueta, EstadoConexion, Maceta, EncabezadoCentral, AvisoPaso } from '../components/moleculas'
import { FormularioIngreso, FormularioRegistro, MenuLateral, TarjetaCentral, Ambiente } from '../components/organismos'
import { PlantillaPanel, PlantillaIngreso } from '../components/plantillas'
import Inicio from './Inicio'
import Ingreso from './Ingreso'
import Registro from './Registro'
import { FICHAS } from './fichasAtomos'
import { FICHAS_MOLECULAS } from './fichasMoleculas'
import { FICHAS_ORGANISMOS, FICHAS_PLANTILLAS, FICHAS_PAGINAS } from './fichasSuperiores'
import styles from './Vitrina.module.css'

const PESTANAS = [
  { id: 'atomos', texto: 'Átomos', fichas: FICHAS, nota: 'Las piezas más pequeñas: no se pueden partir sin que dejen de servir.' },
  { id: 'moleculas', texto: 'Moléculas', fichas: FICHAS_MOLECULAS, nota: 'Cada molécula junta unos pocos átomos para cumplir una sola tarea.' },
  { id: 'organismos', texto: 'Organismos', fichas: FICHAS_ORGANISMOS, nota: 'Secciones completas de la pantalla, hechas de moléculas, átomos y otros organismos.' },
  { id: 'plantillas', texto: 'Plantillas', fichas: FICHAS_PLANTILLAS, nota: 'El plano de una pantalla: dónde va cada organismo, sin datos reales.' },
  { id: 'paginas', texto: 'Páginas', fichas: FICHAS_PAGINAS, nota: 'La plantilla llena con datos: lo que ve la persona.' },
]
const MACETAS_EJEMPLO = [
  { nombre: 'Helecho', planta: 'helecho', estado: 'bien' },
  { nombre: 'Tomatito', planta: 'tomate', estado: 'atencion' },
  { nombre: 'Cactus', planta: 'cactus', estado: 'bien' },
]

const pestanaDeLaUrl = () => {
  const id = window.location.hash.replace('#', '')
  return PESTANAS.some((p) => p.id === id) ? id : 'atomos'
}

// Vitrina de piezas: una pestaña por nivel de Atomic Design y una ficha por pieza.
// Cada pestaña tiene su dirección (#atomos, #moleculas...) para compartirla o volver a ella.
export default function Vitrina() {
  const [pestana, setPestana] = useState(pestanaDeLaUrl)
  const [correo, setCorreo] = useState('')
  const [recordar, setRecordar] = useState(true)
  const [lectura, setLectura] = useState({ temp: 24, humedad: 55, macetas: 1 })

  useEffect(() => {
    const alCambiar = () => setPestana(pestanaDeLaUrl())
    window.addEventListener('hashchange', alCambiar)
    return () => window.removeEventListener('hashchange', alCambiar)
  }, [])

  const elegir = (id) => {
    window.history.replaceState(null, '', `#${id}`)
    setPestana(id)
  }

  const recargar = () => setLectura((l) => ({
    temp: 8 + Math.round(Math.random() * 30),
    humedad: 30 + Math.round(Math.random() * 50),
    macetas: (l.macetas % 6) + 1,
  }))

  const muestras = {
    LogoMoray: (
      <>
        <LogoMoray />
        <span className={styles.fondoVerde}><LogoMoray variante="oscuro" /></span>
        <LogoMoray conNombre={false} alto={56} />
        <span className={styles.fondoVerde}><LogoMoray variante="oscuro" conNombre={false} alto={56} /></span>
      </>
    ),
    Boton: (
      <>
        <Boton>Entrar</Boton>
        <Boton variante="secundario">Cancelar</Boton>
        <Boton variante="punteado">+ Agregar central</Boton>
        <Boton variante="secundario">Este texto es demasiado largo</Boton>
      </>
    ),
    Campo: (
      <>
        <Campo type="email" placeholder="tucorreo@ejemplo.com" value={correo}
          onChange={(e) => setCorreo(e.target.value)} aria-label="Correo" />
        <Campo placeholder="Dato con error" invalido aria-label="Ejemplo con error" />
      </>
    ),
    Casilla: <Casilla etiqueta="Recordarme" checked={recordar} onChange={(e) => setRecordar(e.target.checked)} />,
    PuntoEstado: (
      <>
        <PuntoEstado estado="bien" tamano={14} />
        <PuntoEstado estado="atencion" tamano={14} />
        <PuntoEstado estado="problema" tamano={14} />
        <PuntoEstado estado="apagado" tamano={14} />
      </>
    ),
    IconoCentral: (<><IconoCentral /><IconoCentral tamano={60} /></>),
    IconoMaceta: (
      <>
        {NOMBRES_PLANTAS.map((n) => (
          <figure key={n} className={styles.planta}>
            <IconoMaceta planta={n} tamano={44} conFondo />
            <figcaption>{PLANTAS[n].etiqueta}</figcaption>
          </figure>
        ))}
      </>
    ),
    Chip: (
      <>
        <Chip>{`${lectura.macetas} de 6`}</Chip>
        <Chip tono="brote">{`${lectura.temp} °C`}</Chip>
        <Chip tono="dato">{`${lectura.humedad} %`}</Chip>
        <Chip temperatura={lectura.temp} />
        <Chip tono="frío">10 °C</Chip>
        <Chip tono="templado">22 °C</Chip>
        <Chip tono="calor">33 °C</Chip>
        <Boton variante="secundario" onClick={recargar}>Recargar datos</Boton>
      </>
    ),
    EspacioLibre: <div style={{ width: 110 }}><EspacioLibre /></div>,
    IconoOjo: (<span style={{ display: 'inline-flex', gap: 16, color: 'var(--moray-verde)' }}><IconoOjo /><IconoOjo tachado /><IconoOjo tamano={32} /></span>),
    CampoConEtiqueta: (
      <div className={styles.columna}>
        <CampoConEtiqueta etiqueta="Correo" type="email" placeholder="tucorreo@ejemplo.com" />
        <CampoConEtiqueta etiqueta="Contraseña" type="password" error="La contraseña es muy corta" />
      </div>
    ),
    EstadoConexion: (
      <div className={styles.columna}>
        <EstadoConexion minutos={1} />
        <EstadoConexion minutos={25} />
        <EstadoConexion minutos={180} />
      </div>
    ),
    Maceta: (
      <div className={styles.macetas}>
        <Maceta nombre="Helecho" planta="helecho" />
        <Maceta nombre="Tomatito" planta="tomate" estado="atencion" onClick={() => {}} />
        <Maceta nombre="Cactus" planta="cactus" estado="problema" />
      </div>
    ),
    EncabezadoCentral: (
      <div className={styles.columna}>
        <EncabezadoCentral nombre="Central 1" minutos={1} macetas={lectura.macetas} />
        <EncabezadoCentral nombre="Central 2" minutos={75} macetas={6} />
      </div>
    ),
    AvisoPaso: <AvisoPaso texto="agrega tus macetas a la Central 1. Le quedan 5 espacios." accion="Agregar maceta" />,
    FormularioIngreso: <FormularioIngreso error={null} />,
    FormularioRegistro: <FormularioRegistro />,
    MenuLateral: <div className={styles.menu}><MenuLateral activo="ambientes" /></div>,
    TarjetaCentral: (
      <div className={styles.ancho}><TarjetaCentral nombre="Central 1" minutos={1} macetas={MACETAS_EJEMPLO} onEntrar={() => {}} /></div>
    ),
    Ambiente: (
      <div className={styles.completo}>
        <Ambiente nombre="Mi cuarto" onAgregarCentral={() => {}}>
          <TarjetaCentral nombre="Central 1" minutos={1} macetas={MACETAS_EJEMPLO.slice(0, 2)} onEntrar={() => {}} />
          <TarjetaCentral nombre="Central 2" minutos={40} macetas={MACETAS_EJEMPLO.slice(2)} onEntrar={() => {}} />
        </Ambiente>
      </div>
    ),
    PlantillaPanel: (
      <div className={styles.marco}>
        <PlantillaPanel alto="420px" subtitulo="Subtítulo" titulo="Título de la pantalla"
          accion={<div className={styles.caja}>accion</div>}>
          <div className={styles.caja}>children: AvisoPaso</div>
          <div className={`${styles.caja} ${styles.cajaAlta}`}>children: Ambiente (fila completa)</div>
        </PlantillaPanel>
      </div>
    ),
    PlantillaIngreso: (
      <div className={styles.marco}>
        <PlantillaIngreso alto="420px"><div className={`${styles.caja} ${styles.cajaAlta}`}>children: formulario</div></PlantillaIngreso>
      </div>
    ),
    Inicio: <div className={styles.marco}><Inicio alto="640px" /></div>,
    Ingreso: <div className={styles.marco}><Ingreso alto="640px" /></div>,
    Registro: <div className={styles.marco}><Registro alto="640px" /></div>,
  }

  const actual = PESTANAS.find((p) => p.id === pestana)

  return (
    <main className={styles.pagina}>
      <header className={styles.cabecera}>
        <LogoMoray alto={44} />
        <h1 className={styles.titulo}>Piezas de la web</h1>
        <p className={styles.texto}>
          Las piezas de la web de Moray, de las más pequeñas a las más grandes. Cada ficha dice
          cómo se importa, cómo se usa, qué props recibe y cuáles son sus límites.
        </p>
      </header>
      <div className={styles.pestanas} role="tablist" aria-label="Niveles de Atomic Design">
        {PESTANAS.map((p, i) => (
          <button key={p.id} type="button" role="tab" id={`pestana-${p.id}`} aria-selected={p.id === pestana}
            aria-controls="panel-piezas" className={`${styles.pestana} ${p.id === pestana ? styles.elegida : ''}`}
            onClick={() => elegir(p.id)}>
            <span className={styles.numero}>{i + 1}</span>{p.texto}<span className={styles.cuenta}>{p.fichas.length}</span>
          </button>
        ))}
      </div>
      <section id="panel-piezas" role="tabpanel" aria-labelledby={`pestana-${actual.id}`} className={styles.panel}>
        <p className={styles.nota}>{actual.nota}</p>
        <div className={styles.lista}>
          {actual.fichas.map((f) => <Ficha key={f.nombre} ficha={f} muestra={muestras[f.nombre]} />)}
        </div>
      </section>
    </main>
  )
}

function Ficha({ ficha, muestra }) {
  const ancha = ['ORGANISMO', 'PLANTILLA', 'PÁGINA'].includes(ficha.nivel)
  return (
    <article className={styles.ficha} id={ficha.nombre}>
      <div className={styles.encabezado}>
        <span className={styles.nivel}>{ficha.nivel}</span>
        <h2 className={styles.nombre}>{ficha.nombre}</h2>
      </div>
      <p className={styles.descripcion}>{ficha.descripcion} <span className={styles.donde}>Aparece en: {ficha.donde}</span></p>
      {ficha.usa && (
        <p className={styles.receta}>
          <span className={styles.recetaTitulo}>Junta:</span>
          {ficha.usa.map((u, i) => (
            <span key={u} className={styles.recetaParte}>{i > 0 && <span className={styles.mas}>+</span>}<code>{u}</code></span>
          ))}
        </p>
      )}

      <div className={ancha ? styles.cuerpoAncho : styles.cuerpo}>
        <div className={styles.muestra}>{muestra}</div>
        <div className={styles.codigos}>
          <h3 className={styles.subtitulo}>Cómo se importa</h3>
          <pre className={styles.codigo}><code>{ficha.importar}</code></pre>
          <h3 className={styles.subtitulo}>Cómo se usa</h3>
          <pre className={styles.codigo}><code>{ficha.usar}</code></pre>
        </div>
      </div>

      <h3 className={styles.subtitulo}>Props</h3>
      <div className={styles.tablaCaja}>
        <table className={styles.tabla}>
          <thead><tr><th>Prop</th><th>Valores</th><th>Por defecto</th></tr></thead>
          <tbody>
            {ficha.props.map(([p, v, d]) => (
              <tr key={p}><td><code>{p}</code></td><td>{v}</td><td><code>{d}</code></td></tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className={styles.columnas}>
        <div>
          <h3 className={styles.subtitulo}>Características</h3>
          <ul className={styles.puntos}>{ficha.caracteristicas.map((c) => <li key={c}>{c}</li>)}</ul>
        </div>
        <div>
          <h3 className={styles.subtitulo}>Límites</h3>
          <ul className={`${styles.puntos} ${styles.limites}`}>{ficha.limites.map((c) => <li key={c}>{c}</li>)}</ul>
        </div>
      </div>
    </article>
  )
}
