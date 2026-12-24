import { useState } from 'react'
import { Boton, Campo, IconoCentral } from '../atomos'
import Ventana from './Ventana'
import styles from './FormularioCentral.module.css'

export default function FormularioCentral({ ambientes = [], onClose, onAgregarAmbiente }) {
  const [ambienteElegido, setAmbienteElegido] = useState(ambientes[0]?.nombre ?? 'Ambiente nuevo')

  return (
    <Ventana titulo="Agregar una central" texto="Cada central cuida hasta 6 macetas." onClose={onClose}>
      <div className={styles.pasos}>
        <section className={styles.paso}>
          <span className={styles.numero}>1</span>
          <div className={styles.detalle}>
            <h3 className={styles.tituloPaso}>¿En qué ambiente va?</h3>
            <div className={styles.ambientes} role="radiogroup" aria-label="Elegir ambiente">
              {ambientes.map((ambiente) => {
                const cantidad = ambiente.centrales?.length ?? 0
                return (
                  <label className={styles.opcion} key={ambiente.nombre}>
                    <input
                      type="radio"
                      name="ambienteCentral"
                      value={ambiente.nombre}
                      checked={ambienteElegido === ambiente.nombre}
                      onChange={() => setAmbienteElegido(ambiente.nombre)}
                    />
                    <span>{ambiente.nombre} · {cantidad} {cantidad === 1 ? 'central' : 'centrales'}</span>
                  </label>
                )
              })}
              <button className={styles.nuevoAmbiente} type="button" onClick={onAgregarAmbiente}>+ Ambiente nuevo</button>
            </div>
          </div>
        </section>

        <section className={styles.paso}>
          <span className={styles.numero}>2</span>
          <div className={styles.detalle}>
            <h3 className={styles.tituloPaso}>Conecta la central nueva</h3>
            <p className={styles.ayuda}>Enchúfala cerca de las otras y mantén presionado su botón 3 segundos, hasta que su luz parpadee.</p>
            <div className={styles.centralEncontrada}>
              <span className={styles.iconoCentral}><IconoCentral /></span>
              <span className={styles.infoCentral}>
                <strong>Central nueva encontrada</strong>
                <span>Lista para unirse a {ambienteElegido}</span>
              </span>
              <span className={styles.estado}>Conectada</span>
            </div>
          </div>
        </section>

        <section className={styles.paso}>
          <span className={styles.numero}>3</span>
          <div className={styles.detalle}>
            <label className={styles.etiqueta} htmlFor="nombre-central-nueva">Ponle un nombre</label>
            <Campo id="nombre-central-nueva" name="nombreCentral" maxLength={16} placeholder="Central nueva" />
            <p className={styles.ayuda}>Por ejemplo: Ventana, Escritorio o Repisa.</p>
          </div>
        </section>
      </div>

      <footer className={styles.acciones}>
        <div><Boton variante="secundario" onClick={onClose}>Cancelar</Boton></div>
        <div><Boton onClick={onClose}>Agregar a {ambienteElegido}</Boton></div>
      </footer>
    </Ventana>
  )
}
