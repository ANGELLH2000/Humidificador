import { useState } from 'react'
import { Boton, Campo, IconoMaceta } from '../atomos'
import { iconoUri, leerRespuesta, textoParaCopiar } from '../../services/fichas'
import Ventana from './Ventana'
import styles from './FormularioFicha.module.css'

export default function FormularioFicha({ nombreInicial = '', onClose, onCrear }) {
  const [nombre, setNombre] = useState(nombreInicial)
  const [respuesta, setRespuesta] = useState('')
  const [copiado, setCopiado] = useState('')
  const [error, setError] = useState('')
  const [guardando, setGuardando] = useState(false)
  const leido = leerRespuesta(respuesta)
  const limpio = nombre.trim()
  const texto = textoParaCopiar(limpio)

  async function copiar() {
    try {
      await navigator.clipboard.writeText(texto)
      setCopiado('Texto copiado.')
    } catch {
      setCopiado('No se pudo copiar. Selecciónalo y cópialo a mano.')
    }
  }

  async function guardar(evento) {
    evento.preventDefault()
    setError('')
    setGuardando(true)
    const resultado = await onCrear({ nombre: limpio, rangos: leido.rangos, luz: leido.luz, riego: leido.riego, icono: leido.icono })
    setGuardando(false)
    if (resultado?.ok) {
      onClose()
    } else {
      setError(resultado?.mensaje || 'No se pudo crear la ficha.')
    }
  }

  return (
    <Ventana etiqueta="Nueva ficha" titulo={limpio ? `Ficha de ${limpio}` : 'Crea la ficha de tu planta'} texto="Créala en dos pasos." onClose={onClose}>
      <form className={styles.formulario} onSubmit={guardar}>
        <label className={styles.paso} htmlFor="ficha-nombre">
          <span>Nombre de la planta</span>
          <Campo id="ficha-nombre" value={nombre} maxLength={20} autoComplete="off" placeholder="Por ejemplo: Lavanda" onChange={(evento) => { setNombre(evento.target.value); setError('') }} />
        </label>

        <section className={styles.paso}>
          <h3>1. Copia este texto y pégalo en ChatGPT u otro buscador</h3>
          <p className={styles.texto}>{texto}</p>
          <div className={styles.copiar}>
            <Boton variante="secundario" onClick={copiar} disabled={!limpio}>Copiar texto</Boton>
            <span role="status">{copiado}</span>
          </div>
        </section>

        <label className={styles.paso} htmlFor="ficha-respuesta">
          <span>2. Pega aquí la respuesta</span>
          <textarea id="ficha-respuesta" className={styles.respuesta} rows={7} value={respuesta} onChange={(evento) => { setRespuesta(evento.target.value); setError('') }} />
        </label>

        {respuesta.trim() && leido.faltan.length > 0 && <p className={styles.aviso}>Falta en la respuesta: {leido.faltan.join(', ')}.</p>}

        {respuesta.trim() && (
          <div className={styles.vista}>
            {leido.icono
              ? <span className={styles.icono}><img src={iconoUri(leido.icono)} width="40" height="40" alt="Icono de la planta" /></span>
              : <IconoMaceta planta="generica" tamano={40} conFondo animado={false} />}
            <span>{leido.icono ? 'Así se verá su icono' : 'La respuesta no trae un icono válido; usará el genérico.'}</span>
          </div>
        )}

        {error && <p className={styles.error} role="alert">{error}</p>}

        <footer className={styles.acciones}>
          <div><Boton variante="secundario" onClick={onClose}>Cancelar</Boton></div>
          <div><Boton type="submit" disabled={guardando || limpio.length < 2 || leido.faltan.length > 0}>{guardando ? 'Creando…' : 'Crear ficha'}</Boton></div>
        </footer>
      </form>
    </Ventana>
  )
}
