import { Boton, PuntoEstado } from '../components/atomos'
import { SENSORES } from '../components/moleculas/sensores'
import { PlantillaPanel } from '../components/plantillas'
import styles from './Avisos.module.css'

function cuando(fecha) {
  const valor = fecha ? new Date(fecha) : null
  if (!valor || Number.isNaN(valor.getTime())) return null
  const hora = valor.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })
  if (valor.toDateString() === new Date().toDateString()) return `las ${hora}`
  return `el ${valor.toLocaleDateString(undefined, { day: 'numeric', month: 'short' })} a las ${hora}`
}

function textosDe(aviso) {
  const lugar = [aviso.ambiente, aviso.central].filter(Boolean)
  const unidad = SENSORES[aviso.sensor]?.unidad ?? ''
  if (aviso.tipo === 'conexion') {
    const desde = cuando(aviso.fecha)
    return {
      titulo: `${aviso.central} sin conexión`,
      detalle: [aviso.ambiente, desde ? `sin datos desde ${desde}` : 'todavía no envía datos'].filter(Boolean).join(' · '),
    }
  }
  if (aviso.tipo === 'agua') {
    return {
      titulo: `Al depósito de ${aviso.maceta} le queda ${aviso.valor} %`,
      detalle: [...lugar, `su límite es ${aviso.min} %`].join(' · '),
    }
  }
  const nombre = (SENSORES[aviso.sensor]?.largo ?? aviso.sensor).toLowerCase()
  const limite = aviso.valor < aviso.min ? `su mínimo es ${aviso.min}${unidad}` : `su máximo es ${aviso.max}${unidad}`
  return {
    titulo: `${aviso.maceta}: ${nombre} en ${aviso.valor}${unidad}`,
    detalle: [...lugar, limite].join(' · '),
  }
}

export default function Avisos({ avisos = [], cargando = false, error = '', menuOpciones, onMenu, alto, onVerCentral, onVerMaceta }) {
  const cantidad = avisos.length
  return (
    <PlantillaPanel menuActivo="avisos" menuOpciones={menuOpciones} onMenu={onMenu} alto={alto} titulo="Avisos">
      <section className={styles.avisos}>
        {cargando ? (
          <p className={styles.estado} role="status" aria-busy="true">Cargando avisos...</p>
        ) : error ? (
          <p className={`${styles.estado} ${styles.error}`} role="alert">{error}</p>
        ) : cantidad === 0 ? (
          <div className={styles.enOrden}>
            <PuntoEstado estado="bien" tamano={12} />
            <div>
              <h2>Todo en orden</h2>
              <p>Tus plantas y centrales no necesitan nada por ahora.</p>
            </div>
          </div>
        ) : (
          <>
            <p className={styles.resumen}>{cantidad === 1 ? '1 cosa necesita atención' : `${cantidad} cosas necesitan atención`}</p>
            <ul className={styles.lista}>
              {avisos.map((aviso, indice) => {
                const { titulo, detalle } = textosDe(aviso)
                const esConexion = aviso.tipo === 'conexion'
                return (
                  <li className={styles.aviso} key={`${aviso.tipo}-${aviso.centralId}-${aviso.maceta ?? ''}-${aviso.sensor ?? ''}-${indice}`}>
                    <PuntoEstado estado={esConexion ? 'problema' : 'atencion'} tamano={10} />
                    <div className={styles.textos}>
                      <h2>{titulo}</h2>
                      <p>{detalle}</p>
                    </div>
                    {esConexion
                      ? onVerCentral && <Boton variante="secundario" onClick={() => onVerCentral(aviso)}>Ver central</Boton>
                      : onVerMaceta && <Boton variante="secundario" onClick={() => onVerMaceta(aviso)}>Ver maceta</Boton>}
                  </li>
                )
              })}
            </ul>
          </>
        )}
      </section>
    </PlantillaPanel>
  )
}
