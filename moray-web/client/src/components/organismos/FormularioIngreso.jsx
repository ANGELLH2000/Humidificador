import { useState } from 'react'
import { Boton, Casilla } from '../atomos'
import { CampoConEtiqueta } from '../moleculas'
import styles from './FormularioIngreso.module.css'

// Organismo FormularioIngreso = 2 moléculas CampoConEtiqueta (correo y contraseña) + átomo Casilla
// + 2 átomos Boton (Entrar y Entrar con Google) + enlaces para recuperar la contraseña y crear cuenta.
// onEntrar recibe { correo, contrasena, recordar }. error muestra un mensaje debajo de la contraseña.
export default function FormularioIngreso({ onEntrar, onGoogle, onOlvido, onCrearCuenta, error, cargando = false }) {
  const [correo, setCorreo] = useState('')
  const [contrasena, setContrasena] = useState('')
  const [recordar, setRecordar] = useState(true)

  const enviar = (e) => {
    e.preventDefault()
    onEntrar?.({ correo, contrasena, recordar })
  }

  return (
    <form className={styles.formulario} onSubmit={enviar}>
      <div>
        <h1 className={styles.titulo}>Entrar</h1>
        <p className={styles.subtitulo}>Ingresa con tu correo o con tu cuenta de Google.</p>
      </div>
      <CampoConEtiqueta etiqueta="Correo" type="email" autoComplete="email" required
        placeholder="tucorreo@ejemplo.com" value={correo} onChange={(e) => setCorreo(e.target.value)} />
      <CampoConEtiqueta etiqueta="Contraseña" type="password" autoComplete="current-password" required
        placeholder="••••••••" value={contrasena} onChange={(e) => setContrasena(e.target.value)} error={error} />
      <div className={styles.fila}>
        <Casilla etiqueta="Recordarme" checked={recordar} onChange={(e) => setRecordar(e.target.checked)} />
        <button type="button" className={styles.enlace} onClick={onOlvido}>¿Olvidaste tu contraseña?</button>
      </div>
      <Boton type="submit" anchoCompleto disabled={cargando}>{cargando ? 'Entrando…' : 'Entrar'}</Boton>
      <div className={styles.separador} aria-hidden="true"><span />o<span /></div>
      <Boton variante="secundario" anchoCompleto onClick={onGoogle}>Entrar con Google</Boton>
      <p className={styles.pie}>
        ¿Primera vez en Moray? <button type="button" className={styles.enlace} onClick={onCrearCuenta}>Crear cuenta</button>
      </p>
    </form>
  )
}
