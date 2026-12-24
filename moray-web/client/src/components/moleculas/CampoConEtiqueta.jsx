import { useId } from 'react'
import { Campo } from '../atomos'
import { LIMITES, recortar } from '../atomos/limites'
import styles from './CampoConEtiqueta.module.css'

// Molécula CampoConEtiqueta = texto de etiqueta + átomo Campo (+ mensaje de error si hace falta).
// Todo lo demás (type, value, onChange, placeholder...) pasa directo al Campo.
export default function CampoConEtiqueta({ etiqueta, error, id, ...resto }) {
  const idAuto = useId()
  const idCampo = id ?? idAuto
  const idError = `${idCampo}-error`
  return (
    <div className={styles.grupo}>
      <label htmlFor={idCampo} className={styles.etiqueta}>
        {recortar(etiqueta, LIMITES.CampoConEtiqueta.etiqueta, 'CampoConEtiqueta')}
      </label>
      <Campo id={idCampo} invalido={Boolean(error)} aria-describedby={error ? idError : undefined} {...resto} />
      {error && (
        <span id={idError} className={styles.error}>
          {recortar(error, LIMITES.CampoConEtiqueta.error, 'CampoConEtiqueta')}
        </span>
      )}
    </div>
  )
}
