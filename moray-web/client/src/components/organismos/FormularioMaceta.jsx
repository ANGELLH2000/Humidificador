import { useState } from 'react'
import { Boton, Campo, IconoMaceta } from '../atomos'
import Ventana from './Ventana'
import styles from './FormularioMaceta.module.css'

const PLANTAS = [
  { nombre: 'Albahaca', planta: 'albahaca' },
  { nombre: 'Aloe', planta: 'aloe' },
  { nombre: 'Cactus', planta: 'cactus' },
  { nombre: 'Fresa', planta: 'fresa' },
  { nombre: 'Genérica', planta: 'generica' },
  { nombre: 'Girasol', planta: 'girasol' },
  { nombre: 'Helecho', planta: 'helecho' },
  { nombre: 'Monstera', planta: 'monstera' },
  { nombre: 'Orquídea', planta: 'orquidea' },
  { nombre: 'Poto', planta: 'poto' },
  { nombre: 'Suculenta', planta: 'suculenta' },
  { nombre: 'Tomate', planta: 'tomate' },
]

export default function FormularioMaceta({ onClose }) {
  const [plantaElegida, setPlantaElegida] = useState('helecho')

  return (
    <Ventana titulo="Agregar una maceta" texto="Ponle un nombre y elige la planta." onClose={onClose}>
      <div className={styles.formulario}>
        <div className={styles.campo}>
          <label className={styles.etiqueta} htmlFor="nombre-maceta">Nombre de la maceta</label>
          <Campo id="nombre-maceta" name="nombreMaceta" maxLength={12} placeholder="Por ejemplo: Helecho" />
          <span className={styles.ayuda}>Hasta 12 letras.</span>
        </div>

        <fieldset className={styles.selector}>
          <legend className={styles.etiqueta}>Elige una planta</legend>
          <div className={styles.plantas}>
            {PLANTAS.map((opcion) => (
              <label className={styles.planta} key={opcion.planta}>
                <input
                  type="radio"
                  name="tipoPlanta"
                  value={opcion.planta}
                  checked={plantaElegida === opcion.planta}
                  onChange={() => setPlantaElegida(opcion.planta)}
                />
                <span className={styles.tarjetaPlanta}>
                  <IconoMaceta planta={opcion.planta} tamano={42} animado={false} />
                  <span>{opcion.nombre}</span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>
      </div>

      <footer className={styles.acciones}>
        <div><Boton variante="secundario" onClick={onClose}>Cancelar</Boton></div>
        <div><Boton onClick={onClose}>Agregar maceta</Boton></div>
      </footer>
    </Ventana>
  )
}
