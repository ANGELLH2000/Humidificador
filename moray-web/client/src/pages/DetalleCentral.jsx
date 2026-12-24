import { Boton, IconoCentral } from '../components/atomos'
import { TarjetaMaceta } from '../components/moleculas'
import { PlantillaPanel } from '../components/plantillas'
import styles from './DetalleCentral.module.css'

const MACETAS_EJEMPLO = [
  { nombre: 'Monstera', planta: 'monstera', estado: 'atencion', conectado: 'Sensores de suelo y aire', suelo: '21 %', aire: '55 %', agua: '—', nota: 'La tierra está seca: toca regar hoy.' },
  { nombre: 'Orquídea', planta: 'orquidea', estado: 'atencion', conectado: 'Humidificador y sensores', suelo: '39 %', aire: '64 %', agua: '12 %', nota: 'Al depósito le queda poca agua.' },
  { nombre: 'Helecho', planta: 'helecho', estado: 'bien', conectado: 'Humidificador y sensores', suelo: '48 %', aire: '71 %', agua: '62 %', nota: 'Niebla 10 min cada hora.' },
  { nombre: 'Albahaca', planta: 'generica', estado: 'bien', conectado: 'Sensores y luz', suelo: '44 %', aire: '58 %', agua: '—', nota: 'Recibió 6 h de luz hoy.' },
  { nombre: 'Cactus', planta: 'cactus', estado: 'bien', conectado: 'Sensor de suelo', suelo: '12 %', aire: '—', agua: '—', nota: 'Seco, como le gusta.' },
  { nombre: 'Peperomia', planta: 'generica', estado: 'bien', conectado: 'Sensor de suelo', suelo: '41 %', aire: '—', agua: '—', nota: 'Sin novedades.' },
]

export default function DetalleCentral({ ambiente = 'Piso 1', central = {}, menuOpciones, onMenu, alto, onVolver }) {
  const macetas = (central.macetas?.length ? central.macetas : MACETAS_EJEMPLO).slice(0, 6)
  const nombre = central.nombre || 'Central 1'

  return (
    <PlantillaPanel menuActivo="ambientes" menuOpciones={menuOpciones} onMenu={onMenu} alto={alto}>
      <section className={styles.detalle}>
        <nav className={styles.ruta} aria-label="Ruta">
          <button type="button" onClick={onVolver}>Ambientes</button>
          <span aria-hidden="true">›</span>
          <span>{ambiente}</span>
          <span aria-hidden="true">›</span>
          <strong>{nombre}</strong>
        </nav>

        <header className={styles.cabecera}>
          <IconoCentral tamano={64} invertido />
          <div className={styles.infoCentral}>
            <p>{ambiente}</p>
            <h1>{nombre}</h1>
            <span>En línea · {macetas.length} de 6 macetas · última lectura hace 12 s</span>
          </div>
          <div className={styles.botonCambiar}><Boton variante="secundario">Cambiar nombre</Boton></div>
        </header>

        <div className={styles.resumen}>
          <span>{macetas.length} de 6 macetas conectadas a esta central</span>
        </div>

        <div className={styles.macetas}>
          {macetas.map((maceta, indice) => <TarjetaMaceta key={`${maceta.nombre}-${indice}`} maceta={maceta} />)}
        </div>

        {macetas.length < 6 && (
          <p className={styles.libres}>
            {macetas.length === 5 ? 'Queda 1 lugar libre' : `Quedan ${6 - macetas.length} lugares libres`} en esta central.
          </p>
        )}
      </section>
    </PlantillaPanel>
  )
}
