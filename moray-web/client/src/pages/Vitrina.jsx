import { useState } from 'react'
import { Boton, Campo, Casilla, PuntoEstado, IconoCentral, IconoMaceta, Chip, EspacioLibre } from '../components/atomos'
import { FICHAS } from './fichasAtomos'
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
  }

  return (
    <main className={styles.pagina}>
      <header className={styles.cabecera}>
        <h1 className={styles.titulo}>Átomos de Moray</h1>
        <p className={styles.texto}>
          Las piezas más pequeñas de la web. Cada ficha dice cómo se importa, cómo se usa,
          qué props recibe y cuáles son sus límites.
        </p>
      </header>
      <div className={styles.lista}>
        {FICHAS.map((f) => <Ficha key={f.nombre} ficha={f} muestra={muestras[f.nombre]} />)}
      </div>
    </main>
  )
}

function Ficha({ ficha, muestra }) {
  return (
    <article className={styles.ficha} id={ficha.nombre}>
      <div className={styles.encabezado}>
        <span className={styles.nivel}>ÁTOMO</span>
        <h2 className={styles.nombre}>{ficha.nombre}</h2>
      </div>
      <p className={styles.descripcion}>{ficha.descripcion} <span className={styles.donde}>Aparece en: {ficha.donde}</span></p>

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
