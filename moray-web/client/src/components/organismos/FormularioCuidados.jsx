import { useState } from 'react'
import { Boton } from '../atomos'
import { SENSORES } from '../moleculas/sensores'
import Ventana from './Ventana'
import styles from './FormularioCuidados.module.css'

const MINIMO_AGUA = 10

const MODOS = [
  { valor: 'automatico', texto: 'Automático' },
  { valor: 'encendido', texto: 'Encendido' },
  { valor: 'apagado', texto: 'Apagado' },
]

const COMPARADORES = [
  { valor: 'baja', texto: 'baja de' },
  { valor: 'sube', texto: 'sube de' },
]

const unidad = (sensor) => SENSORES[sensor]?.unidad.trim() ?? ''
const nombreSensor = (sensor) => SENSORES[sensor]?.largo ?? sensor

function aTexto(rangos, actuadores) {
  return {
    rangos: Object.fromEntries(Object.entries(rangos).map(([sensor, rango]) => [sensor, { min: String(rango.min), max: String(rango.max) }])),
    actuadores: actuadores.map((regla) => ({
      ...regla,
      encender: { ...regla.encender, valor: String(regla.encender.valor) },
      apagar: String(regla.apagar),
      bloqueo: { ...regla.bloqueo, valor: String(regla.bloqueo.valor) },
    })),
  }
}

const aNumero = (texto) => (String(texto).trim() === '' ? NaN : Number(String(texto).replace(',', '.')))

function CampoNumero({ id, valor, sensor, etiqueta, onCambio }) {
  return (
    <label className={styles.numero} htmlFor={id}>
      <span className={styles.oculto}>{etiqueta}</span>
      <input id={id} type="text" inputMode="decimal" value={valor} onChange={(evento) => onCambio(evento.target.value)} autoComplete="off" />
      <span className={styles.unidad} aria-hidden="true">{unidad(sensor)}</span>
    </label>
  )
}

function Selector({ id, valor, opciones, etiqueta, onCambio, clase = '' }) {
  return (
    <label className={`${styles.selector} ${clase}`} htmlFor={id}>
      <span className={styles.oculto}>{etiqueta}</span>
      <select id={id} value={valor} onChange={(evento) => onCambio(evento.target.value)}>
        {opciones.map((opcion) => <option key={opcion.valor} value={opcion.valor}>{opcion.texto}</option>)}
      </select>
    </label>
  )
}

export default function FormularioCuidados({ maceta, cuidados, onClose, onGuardar }) {
  const { sensores, porDefecto } = cuidados
  const [datos, setDatos] = useState(() => aTexto(cuidados.rangos, cuidados.actuadores))
  const [error, setError] = useState('')
  const [guardando, setGuardando] = useState(false)
  const opcionesSensor = sensores.map((sensor) => ({ valor: sensor, texto: nombreSensor(sensor) }))

  function cambiarRango(sensor, extremo, valor) {
    setError('')
    setDatos((actual) => ({ ...actual, rangos: { ...actual.rangos, [sensor]: { ...actual.rangos[sensor], [extremo]: valor } } }))
  }

  function cambiarRegla(indice, cambio) {
    setError('')
    setDatos((actual) => ({ ...actual, actuadores: actual.actuadores.map((regla, i) => (i === indice ? cambio(regla) : regla)) }))
  }

  function restaurar() {
    setError('')
    setDatos(aTexto(porDefecto.rangos, porDefecto.actuadores))
  }

  async function guardar(evento) {
    evento.preventDefault()
    const rangos = {}
    for (const sensor of sensores) {
      const min = aNumero(datos.rangos[sensor].min)
      const max = aNumero(datos.rangos[sensor].max)
      if (!Number.isFinite(min) || !Number.isFinite(max) || min >= max) {
        setError(`En ${nombreSensor(sensor)}, el mínimo debe ser un número menor que el máximo.`)
        return
      }
      rangos[sensor] = { min, max }
    }

    const actuadores = []
    for (const regla of datos.actuadores) {
      const valor = aNumero(regla.encender.valor)
      const apagar = aNumero(regla.apagar)
      const bloqueo = aNumero(regla.bloqueo.valor)
      if (!Number.isFinite(valor) || !Number.isFinite(apagar) || (regla.bloqueo.activo && !Number.isFinite(bloqueo))) {
        setError(`Revisa los números de ${regla.nombre}.`)
        return
      }
      if (regla.bloqueo.activo && regla.bloqueo.sensor === 'agua' && regla.bloqueo.comparador === 'baja' && bloqueo < MINIMO_AGUA) {
        setError(`En ${regla.nombre}, el bloqueo por agua no puede bajar de ${MINIMO_AGUA} %.`)
        return
      }
      actuadores.push({
        ...regla,
        encender: { ...regla.encender, valor },
        apagar,
        bloqueo: { ...regla.bloqueo, valor: Number.isFinite(bloqueo) ? bloqueo : 0 },
      })
    }

    setError('')
    setGuardando(true)
    const resultado = await onGuardar({ rangos, actuadores })
    setGuardando(false)
    if (resultado?.ok) {
      onClose()
    } else {
      setError(resultado?.mensaje || 'No se pudieron guardar los cuidados.')
    }
  }

  return (
    <Ventana etiqueta="Cuidados" titulo={`Cuidados de ${maceta.nombre}`} texto="Valores por defecto que puedes cambiar." onClose={onClose}>
      <form className={styles.formulario} onSubmit={guardar}>
        {sensores.length > 0 ? (
          <section className={styles.rangos} aria-label="Rango ideal de cada sensor">
            <div className={styles.filaTitulos} aria-hidden="true">
              <span>Sensor que envía la central</span>
              <span>Mínimo</span>
              <span>Máximo</span>
            </div>
            {sensores.map((sensor) => (
              <div className={styles.filaRango} key={sensor}>
                <strong>{nombreSensor(sensor)}</strong>
                <CampoNumero id={`min-${sensor}`} etiqueta={`Mínimo de ${nombreSensor(sensor)}`} sensor={sensor} valor={datos.rangos[sensor].min} onCambio={(valor) => cambiarRango(sensor, 'min', valor)} />
                <CampoNumero id={`max-${sensor}`} etiqueta={`Máximo de ${nombreSensor(sensor)}`} sensor={sensor} valor={datos.rangos[sensor].max} onCambio={(valor) => cambiarRango(sensor, 'max', valor)} />
              </div>
            ))}
          </section>
        ) : (
          <p className={styles.vacio}>La central todavía no envió sensores para esta maceta.</p>
        )}

        {datos.actuadores.length > 0 && sensores.length > 0 && (
          <section className={styles.actuadores} aria-label="Actuadores">
            <h3>Actuadores</h3>
            <p className={styles.ayuda}>Solo los que la central anuncia para esta maceta.</p>
            {datos.actuadores.map((regla, indice) => {
              const id = `actuador-${indice}`
              const cambiar = (cambio) => cambiarRegla(indice, cambio)
              return (
                <article className={`${styles.actuador} ${regla.modo !== 'automatico' ? styles.manual : ''}`} key={regla.nombre}>
                  <header className={styles.cabeceraActuador}>
                    <h4>{regla.nombre}</h4>
                    <Selector id={`${id}-modo`} etiqueta={`Modo de ${regla.nombre}`} clase={styles.modo} valor={regla.modo} opciones={MODOS} onCambio={(modo) => cambiar((r) => ({ ...r, modo }))} />
                  </header>
                  <div className={styles.regla}>
                    <span>Encender si</span>
                    <Selector id={`${id}-sensor`} etiqueta="Sensor que enciende" clase={styles.sensor} valor={regla.encender.sensor} opciones={opcionesSensor} onCambio={(sensor) => cambiar((r) => ({ ...r, encender: { ...r.encender, sensor } }))} />
                    <Selector id={`${id}-comparador`} etiqueta="Condición para encender" clase={styles.comparador} valor={regla.encender.comparador} opciones={COMPARADORES} onCambio={(comparador) => cambiar((r) => ({ ...r, encender: { ...r.encender, comparador } }))} />
                    <CampoNumero id={`${id}-valor`} etiqueta="Valor para encender" sensor={regla.encender.sensor} valor={regla.encender.valor} onCambio={(valor) => cambiar((r) => ({ ...r, encender: { ...r.encender, valor } }))} />
                  </div>
                  <div className={styles.regla}>
                    <span>Apagar al llegar a</span>
                    <CampoNumero id={`${id}-apagar`} etiqueta="Valor para apagar" sensor={regla.encender.sensor} valor={regla.apagar} onCambio={(apagar) => cambiar((r) => ({ ...r, apagar }))} />
                  </div>
                  <div className={`${styles.regla} ${styles.bloqueo} ${regla.bloqueo.activo ? '' : styles.bloqueoInactivo}`}>
                    <label className={styles.casilla} htmlFor={`${id}-bloqueo`}>
                      <input id={`${id}-bloqueo`} type="checkbox" checked={regla.bloqueo.activo} onChange={(evento) => cambiar((r) => ({ ...r, bloqueo: { ...r.bloqueo, activo: evento.target.checked, sensor: r.bloqueo.sensor || sensores[0] } }))} />
                      <span>No encender si</span>
                    </label>
                    <Selector id={`${id}-bloqueo-sensor`} etiqueta="Sensor que bloquea" clase={styles.sensor} valor={regla.bloqueo.sensor || sensores[0]} opciones={opcionesSensor} onCambio={(sensor) => cambiar((r) => ({ ...r, bloqueo: { ...r.bloqueo, sensor } }))} />
                    <Selector id={`${id}-bloqueo-comparador`} etiqueta="Condición que bloquea" clase={styles.comparador} valor={regla.bloqueo.comparador} opciones={COMPARADORES} onCambio={(comparador) => cambiar((r) => ({ ...r, bloqueo: { ...r.bloqueo, comparador } }))} />
                    <CampoNumero id={`${id}-bloqueo-valor`} etiqueta="Valor que bloquea" sensor={regla.bloqueo.sensor || sensores[0]} valor={regla.bloqueo.valor} onCambio={(valor) => cambiar((r) => ({ ...r, bloqueo: { ...r.bloqueo, valor } }))} />
                  </div>
                </article>
              )
            })}
          </section>
        )}

        {error && <p className={styles.error} role="alert">{error}</p>}

        <footer className={styles.acciones}>
          <button type="button" className={styles.restaurar} onClick={restaurar}>Restaurar por defecto</button>
          <div className={styles.botones}>
            <div><Boton variante="secundario" onClick={onClose}>Cancelar</Boton></div>
            <div><Boton type="submit" disabled={guardando || sensores.length === 0}>{guardando ? 'Guardando…' : 'Guardar'}</Boton></div>
          </div>
        </footer>
      </form>
    </Ventana>
  )
}
