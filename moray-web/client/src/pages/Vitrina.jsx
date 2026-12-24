import { useState } from 'react'
import { Boton, Campo, Casilla, PuntoEstado, IconoCentral, IconoMaceta, Chip, EspacioLibre } from '../components/atomos'
import { FICHAS } from './fichasAtomos'
import { FICHAS_MOLECULAS } from './fichasMoleculas'
import { CampoConEtiqueta, EstadoConexion, Maceta, EncabezadoCentral, AvisoPaso } from '../components/moleculas'
import { NOMBRES_PLANTAS, PLANTAS } from '../components/atomos/plantas'
import styles from './Vitrina.module.css'

// Vitrina de átomos: una ficha por átomo con su muestra en vivo, cómo se importa,
// cómo se usa, sus props, características y límites.
export default function Vitrina() {
  const [correo, setCorreo] = useState('')
  const [recordar, setRecordar] = useState(true)
  const [lectura, setLectura] = useState({ temp: 24, humedad: 55, macetas: 1 })

  const recargar = () => setLectura((l) => ({
    temp: 8 + Math.round(Math.random() * 30),
    humedad: 30 + Math.round(Math.random() * 50),
    macetas: (l.macetas % 6) + 1,
  }))

  const muestras = {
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
  }

  return (
    <main className={styles.pagina}>
      <header className={styles.cabecera}>
        <h1 className={styles.titulo}>Piezas de Moray</h1>
        <p className={styles.texto}>
          Las piezas de la web de Moray, de las más pequeñas a las más grandes. Cada ficha dice
          cómo se importa, cómo se usa, qué props recibe y cuáles son sus límites.
        </p>
      </header>
      <nav className={styles.indice} aria-label="Niveles">
        <a href="#atomos">Átomos ({FICHAS.length})</a>
        <a href="#moleculas">Moléculas ({FICHAS_MOLECULAS.length})</a>
      </nav>
      <h2 id="atomos" className={styles.seccion}>Átomos</h2>
      <div className={styles.lista}>
        {FICHAS.map((f) => <Ficha key={f.nombre} ficha={f} muestra={muestras[f.nombre]} />)}
      </div>
      <h2 id="moleculas" className={styles.seccion}>Moléculas</h2>
      <p className={styles.texto}>Cada molécula junta unos pocos átomos para cumplir una sola tarea.</p>
      <div className={styles.lista}>
        {FICHAS_MOLECULAS.map((f) => <Ficha key={f.nombre} ficha={f} muestra={muestras[f.nombre]} />)}
      </div>
    </main>
  )
}

function Ficha({ ficha, muestra }) {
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

      <div className={styles.cuerpo}>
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
