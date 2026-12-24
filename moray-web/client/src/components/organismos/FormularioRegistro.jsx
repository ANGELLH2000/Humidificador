import { useState } from 'react'
import { Boton } from '../atomos'
import { CampoConEtiqueta } from '../moleculas'
import { LIMITES } from '../atomos/limites'
import styles from './FormularioIngreso.module.css'

// Organismo FormularioRegistro = 3 moléculas CampoConEtiqueta (nombre, correo, contraseña) + átomo Boton
// + enlace para volver a entrar. Usa los mismos estilos que FormularioIngreso, para que se vean iguales.
// onRegistrar recibe { nombre, correo, contrasena }. La contraseña pide al menos 8 letras, igual que el servidor.
export default function FormularioRegistro({ onRegistrar, onIrIngreso, error, cargando = false }) {
  const [nombre, setNombre] = useState('')
  const [correo, setCorreo] = useState('')
  const [contrasena, setContrasena] = useState('')
  const min = LIMITES.FormularioRegistro.contrasenaMinima

  const enviar = (e) => {
    e.preventDefault()
    onRegistrar?.({ nombre: nombre.trim(), correo, contrasena })
  }

  return (
    <form className={styles.formulario} onSubmit={enviar}>
      <div>
        <h1 className={styles.titulo}>Crear cuenta</h1>
        <p className={styles.subtitulo}>Con tu cuenta verás tus centrales y macetas desde cualquier lugar.</p>
      </div>
      <CampoConEtiqueta etiqueta="Nombre" autoComplete="name" required maxLength={LIMITES.FormularioRegistro.nombre}
        placeholder="Tu nombre" value={nombre} onChange={(e) => setNombre(e.target.value)} />
      <CampoConEtiqueta etiqueta="Correo" type="email" autoComplete="email" required
        placeholder="tucorreo@ejemplo.com" value={correo} onChange={(e) => setCorreo(e.target.value)} />
      <CampoConEtiqueta etiqueta="Contraseña" type="password" autoComplete="new-password" required minLength={min}
        placeholder={`Al menos ${min} letras`} value={contrasena} onChange={(e) => setContrasena(e.target.value)} error={error} />
      <Boton type="submit" anchoCompleto disabled={cargando}>{cargando ? 'Creando…' : 'Crear cuenta'}</Boton>
      <p className={styles.pie}>
        ¿Ya tienes cuenta? <button type="button" className={styles.enlace} onClick={onIrIngreso}>Entrar</button>
      </p>
    </form>
  )
}
