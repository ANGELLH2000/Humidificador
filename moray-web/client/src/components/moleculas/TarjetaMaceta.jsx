import { IconoMaceta } from '../atomos'
import styles from './TarjetaMaceta.module.css'

export default function TarjetaMaceta({ maceta }) {
  const necesitaAlgo = maceta.estado === 'atencion' || maceta.estado === 'problema'
  const estado = necesitaAlgo ? 'Necesita algo' : 'Bien'
  const lecturas = [
    ['Suelo', maceta.suelo ?? '—'],
    ['Aire', maceta.aire ?? '—'],
    ['Agua', maceta.agua ?? '—'],
  ]

  return (
    <article className={`${styles.tarjeta} ${necesitaAlgo ? styles.atencion : ''}`}>
      <div className={styles.encabezado}>
        <div className={styles.icono}>
          <IconoMaceta planta={maceta.planta || 'generica'} tamano={42} animado={false} />
        </div>
        <div className={styles.identidad}>
          <h2>{maceta.nombre}</h2>
          <span className={`${styles.estado} ${necesitaAlgo ? styles.estadoAtencion : ''}`}>{estado}</span>
        </div>
      </div>
      <p className={styles.conectado}>{maceta.conectado}</p>
      <dl className={styles.lecturas}>
        {lecturas.map(([etiqueta, valor]) => (
          <div className={styles.lectura} key={etiqueta}>
            <dt>{etiqueta}</dt>
            <dd>{valor}</dd>
          </div>
        ))}
      </dl>
      <p className={styles.nota}>{maceta.nota}</p>
    </article>
  )
}
