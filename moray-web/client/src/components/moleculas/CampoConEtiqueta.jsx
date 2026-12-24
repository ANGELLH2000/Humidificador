import { useId, useState } from 'react'
import { Campo, IconoOjo } from '../atomos'
import { LIMITES, recortar } from '../atomos/limites'
import styles from './CampoConEtiqueta.module.css'

// Molécula CampoConEtiqueta = texto de etiqueta + átomo Campo (+ mensaje de error si hace falta).
// Si es una contraseña (type="password"), suma un botón con el átomo IconoOjo al costado
// para mostrarla u ocultarla. conOjo={false} lo quita.
// Todo lo demás (value, onChange, placeholder...) pasa directo al Campo.
export default function CampoConEtiqueta({ etiqueta, error, id, type = 'text', conOjo = true, ...resto }) {
  const idAuto = useId()
  const idCampo = id ?? idAuto
  const idError = `${idCampo}-error`
  const [visible, setVisible] = useState(false)
  const esContrasena = type === 'password'
  const llevaOjo = esContrasena && conOjo

  const campo = (
    <Campo id={idCampo} type={esContrasena && visible ? 'text' : type} invalido={Boolean(error)}
      aria-describedby={error ? idError : undefined}
      style={llevaOjo ? { paddingRight: 48 } : undefined} {...resto} />
  )

  return (
    <div className={styles.grupo}>
      <label htmlFor={idCampo} className={styles.etiqueta}>
        {recortar(etiqueta, LIMITES.CampoConEtiqueta.etiqueta, 'CampoConEtiqueta')}
      </label>
      {llevaOjo ? (
        <div className={styles.conOjo}>
          {campo}
          <button type="button" className={styles.ojo} onClick={() => setVisible((v) => !v)}
            aria-label={visible ? 'Ocultar contraseña' : 'Mostrar contraseña'} aria-pressed={visible}
            aria-controls={idCampo} title={visible ? 'Ocultar contraseña' : 'Mostrar contraseña'}>
            <IconoOjo tachado={visible} />
          </button>
        </div>
      ) : campo}
      {error && (
        <span id={idError} className={styles.error}>
          {recortar(error, LIMITES.CampoConEtiqueta.error, 'CampoConEtiqueta')}
        </span>
      )}
    </div>
  )
}
