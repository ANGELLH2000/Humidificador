import { IconoMaceta } from '../atomos'
import styles from './TarjetaMaceta.module.css'

export default function TarjetaMaceta({ maceta }) {
  const necesitaAlgo = maceta.estado === 'atencion' || maceta.estado === 'problema'
  const estado = necesitaAlgo ? 'Necesita algo' : 'Bien'
  const notas = (maceta.notas ?? [maceta.nota]).filter(Boolean)
  const lecturas = typeof maceta.temperatura === 'number' || typeof maceta.humedad === 'number'
    ? [
      ...(typeof maceta.temperatura === 'number' ? [['Temperatura', `${maceta.temperatura} °C`]] : []),
      ...(typeof maceta.humedad === 'number' ? [['Humedad', `${maceta.humedad} %`]] : []),
    ]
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
      <ul className={styles.notas}>
        {notas.slice(0, 4).map((nota, indice) => (
          <li key={`${indice}-${nota}`} className={indice === 3 ? styles.desvanecida : undefined}>{nota}</li>
        ))}
      </ul>
    </article>
  )
}
