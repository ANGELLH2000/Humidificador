import { useState } from 'react'
import { Boton, Campo, IconoMaceta } from '../atomos'
import Ventana from './Ventana'
import { PLANTAS } from './plantasOpciones'
import FichaSugerida from './FichaSugerida'
import { normalizar } from '../atomos/limites'
import { fichaDe } from '../../services/fichas'
import styles from './FormularioMaceta.module.css'
import estilosError from './FormularioAmbiente.module.css'

export default function FormularioEditarMaceta({ maceta, fichas = [], onClose, onGuardar, onNuevaFicha }) {
  const [nombre, setNombre] = useState(maceta.nombre)
  const [planta, setPlanta] = useState(maceta.planta || 'generica')
  const [error, setError] = useState('')
  const [guardando, setGuardando] = useState(false)
  const [usarFicha, setUsarFicha] = useState(false)
  const ficha = fichaDe(fichas, planta)
  const propias = fichas
    .filter((item) => !PLANTAS.some((opcion) => opcion.planta === item.id))
    .map((item) => ({ nombre: item.nombre, planta: item.planta }))
  const opciones = [...PLANTAS, ...propias]

  async function guardar(evento) {
    evento.preventDefault()
    const nombreLimpio = nombre.trim()
    if (!nombreLimpio) {
      setError('Escribe el nombre de la maceta.')
      return
    }

    setError('')
    setGuardando(true)
    const resultado = await onGuardar({ nombre: nombreLimpio, planta, ...(usarFicha && ficha ? { ficha: ficha.id } : {}) })
    setGuardando(false)
    if (resultado?.ok) {
      onClose()
    } else {
      setError(resultado?.mensaje || 'No se pudo guardar la maceta.')
    }
  }

  return (
    <Ventana etiqueta="Editar" titulo="Editar maceta" texto="Cambia su nombre o el tipo de planta." onClose={onClose}>
      <form onSubmit={guardar}>
        <div className={styles.formulario}>
          <div className={styles.campo}>
            <label className={styles.etiqueta} htmlFor="editar-nombre-maceta">Nombre de la maceta</label>
            <Campo
              id="editar-nombre-maceta"
              name="nombreMaceta"
              value={nombre}
              onChange={(evento) => {
                setNombre(evento.target.value)
                setError('')
              }}
              maxLength={12}
              autoComplete="off"
            />
            <span className={styles.ayuda}>Hasta 12 letras.</span>
          </div>

          <fieldset className={styles.selector}>
            <legend className={styles.etiqueta}>Tipo de planta</legend>
            <div className={styles.plantas}>
              {opciones.map((opcion) => (
                <label className={styles.planta} key={opcion.planta}>
                  <input
                    type="radio"
                    name="editarTipoPlanta"
                    value={opcion.planta}
                    checked={normalizar(planta) === normalizar(opcion.planta)}
                    onChange={() => {
                      setPlanta(opcion.planta)
                      setUsarFicha(false)
                    }}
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

        {onNuevaFicha && <FichaSugerida ficha={ficha} usar={usarFicha} onUsar={setUsarFicha} onNuevaFicha={onNuevaFicha} />}

        {error && <p className={estilosError.error} role="alert">{error}</p>}

        <footer className={styles.acciones}>
          <div><Boton variante="secundario" onClick={onClose}>Cancelar</Boton></div>
          <div><Boton type="submit" disabled={guardando}>{guardando ? 'Guardando…' : 'Guardar'}</Boton></div>
        </footer>
      </form>
    </Ventana>
  )
}
