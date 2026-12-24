import { IconoMaceta } from '../atomos'
import { adicionalesDe, valoresDe } from './sensores'
import styles from './TarjetaMaceta.module.css'

function horaLocal(fecha) {
  const valor = new Date(fecha)
  if (!fecha || Number.isNaN(valor.getTime())) return '—'
  return valor.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })
}

export default function TarjetaMaceta({ maceta }) {
  const necesitaAlgo = maceta.estado === 'atencion' || maceta.estado === 'problema'
  const estado = necesitaAlgo ? 'Necesita algo' : 'Bien'
  const notas = (maceta.notas ?? [maceta.nota]).filter(Boolean)
  const lecturasRecientes = Array.isArray(maceta.lecturas) ? maceta.lecturas.slice(0, 4) : []
  const medidos = valoresDe(lecturasRecientes[0] ?? { temperatura: maceta.temperatura, humedad: maceta.humedad })
  const adicionales = adicionalesDe(lecturasRecientes[0])
  const lecturas = medidos.length
    ? medidos.map(({ etiqueta, texto }) => [etiqueta, texto])
    : [
      ['Suelo', maceta.suelo ?? '—'],
      ['Aire', maceta.aire ?? '—'],
      ['Agua', maceta.agua ?? '—'],
    ]

  return (
    <article data-animar className={`${styles.tarjeta} ${necesitaAlgo ? styles.atencion : ''}`}>
      <div className={styles.encabezado}>
        <div className={styles.icono}>
          <IconoMaceta planta={maceta.planta || 'generica'} tamano={42} />
        </div>
        <div className={styles.identidad}>
          <h2>{maceta.nombre}</h2>
          <span className={`${styles.estado} ${necesitaAlgo ? styles.estadoAtencion : ''}`}>{estado}</span>
        </div>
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
            <ul className={styles.mediciones}>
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
      <ul className={styles.notas}>
        {notas.slice(0, 4).map((nota, indice) => (
          <li key={`${indice}-${nota}`} className={indice === 3 ? styles.desvanecida : undefined}>{nota}</li>
        ))}
      </ul>
    </article>
  )
}
