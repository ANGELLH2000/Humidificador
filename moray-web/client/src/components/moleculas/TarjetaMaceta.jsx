import { useEffect, useRef, useState } from 'react'
import { Boton, IconoMaceta } from '../atomos'
import { adicionalesDe, valoresDe } from './sensores'
import styles from './TarjetaMaceta.module.css'

function horaLocal(fecha) {
  const valor = new Date(fecha)
  if (!fecha || Number.isNaN(valor.getTime())) return '—'
  return valor.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })
}

export default function TarjetaMaceta({ maceta, onAbrir, onEditar }) {
  const necesitaAlgo = maceta.estado === 'atencion' || maceta.estado === 'problema'
  const estado = necesitaAlgo ? 'Necesita algo' : 'Bien'
  const notas = (maceta.notas ?? [maceta.nota]).filter(Boolean)
  const lecturasRecientes = Array.isArray(maceta.lecturas) ? maceta.lecturas.slice(0, 10) : []
  const historialRef = useRef(null)
  const [hayMasLecturas, setHayMasLecturas] = useState(false)
  const medidos = valoresDe(lecturasRecientes[0] ?? { temperatura: maceta.temperatura, humedad: maceta.humedad })
  const adicionales = adicionalesDe(lecturasRecientes[0])
  const lecturas = medidos.length
    ? medidos.map(({ etiqueta, texto }) => [etiqueta, texto])
    : [
      ['Suelo', maceta.suelo ?? '—'],
      ['Aire', maceta.aire ?? '—'],
      ['Agua', maceta.agua ?? '—'],
    ]

  useEffect(() => {
    const historial = historialRef.current
    if (!historial || lecturasRecientes.length <= 3) {
      setHayMasLecturas(false)
      return undefined
    }
    const actualizar = () => setHayMasLecturas(historial.scrollTop + historial.clientHeight < historial.scrollHeight - 1)
    actualizar()
    historial.addEventListener('scroll', actualizar)
    return () => historial.removeEventListener('scroll', actualizar)
  }, [lecturasRecientes.length])

  function abrirConTeclado(evento) {
    if (!onAbrir || evento.target !== evento.currentTarget || (evento.key !== 'Enter' && evento.key !== ' ')) return
    evento.preventDefault()
    onAbrir()
  }

  return (
    <article
      data-animar
      className={`${styles.tarjeta} ${necesitaAlgo ? styles.atencion : ''} ${onAbrir ? styles.interactiva : ''}`}
      role={onAbrir ? 'button' : undefined}
      tabIndex={onAbrir ? 0 : undefined}
      onClick={(evento) => {
        if (onAbrir && !evento.target.closest(`.${styles.mediciones}`)) onAbrir()
      }}
      onKeyDown={abrirConTeclado}
    >
      <div className={styles.encabezado}>
        <div className={styles.icono}>
          <IconoMaceta planta={maceta.planta || 'generica'} tamano={42} />
        </div>
        <div className={styles.identidad}>
          <h2>{maceta.nombre}</h2>
          <span className={`${styles.estado} ${necesitaAlgo ? styles.estadoAtencion : ''}`}>{estado}</span>
        </div>
        {onEditar && (
          <button
            type="button"
            className={styles.editar}
            aria-label={`Editar ${maceta.nombre}`}
            onClick={(evento) => {
              evento.stopPropagation()
              onEditar()
            }}
          >
            Editar
          </button>
        )}
      </div>
      {maceta.conectado && <p className={styles.conectado}>{maceta.conectado}</p>}
      <dl className={styles.lecturas}>
        {lecturas.map(([etiqueta, valor]) => (
          <div className={styles.lectura} key={etiqueta}>
            <dt>{etiqueta}</dt>
            <dd>{valor}</dd>
          </div>
        ))}
      </dl>
      {adicionales > 0 && (
        <p className={styles.adicionales}>
          {adicionales === 1 ? '1 dato adicional no se muestra' : `${adicionales} datos adicionales no se muestran`}
        </p>
      )}
      <section className={styles.historial} aria-label="Mediciones recientes">
        {lecturasRecientes.length ? (
          <>
            <p className={styles.ultimaMedicion}>Última medición: {horaLocal(lecturasRecientes[0].fecha)}</p>
            <ul
              ref={historialRef}
              className={`${styles.mediciones} ${lecturasRecientes.length > 3 ? styles.medicionesLimitadas : ''} ${hayMasLecturas ? styles.medicionesConMas : ''}`}
              tabIndex={lecturasRecientes.length > 3 ? 0 : undefined}
              aria-label="Últimas mediciones"
              onKeyDown={(evento) => evento.stopPropagation()}
            >
              {lecturasRecientes.map((lectura, indice) => (
                <li key={`${lectura.fecha}-${indice}`}>
                  {[horaLocal(lectura.fecha), ...valoresDe(lectura).map((valor) => valor.resumen)].join(' · ')}
                </li>
              ))}
            </ul>
          </>
        ) : (
          <p className={styles.sinMediciones}>Sin mediciones todavía</p>
        )}
      </section>
      {onAbrir && (
        <div>
          <Boton variante="secundario" anchoCompleto>Ver datos y gráficas</Boton>
        </div>
      )}
      <ul className={styles.notas}>
        {notas.slice(0, 4).map((nota, indice) => (
          <li key={`${indice}-${nota}`} className={indice === 3 ? styles.desvanecida : undefined}>{nota}</li>
        ))}
      </ul>
    </article>
  )
}
