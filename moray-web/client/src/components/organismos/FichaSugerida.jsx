import { useState } from 'react'
import { Boton } from '../atomos'
import { resumenDe } from '../../services/fichas'
import styles from './FichaSugerida.module.css'

export default function FichaSugerida({ ficha, usar, onUsar, onNuevaFicha }) {
  const [abierta, setAbierta] = useState(false)

  if (!ficha) {
    return (
      <section className={styles.ficha}>
        <h3>¿No está tu planta?</h3>
        <p>Crea su ficha y aparecerá aquí con su icono y sus cuidados.</p>
        <div className={styles.botones}>
          <div><Boton variante="secundario" onClick={onNuevaFicha}>Nueva ficha</Boton></div>
        </div>
      </section>
    )
  }

  return (
    <section className={styles.ficha}>
      <h3>Ficha sugerida: {ficha.nombre}</h3>
      <p>{resumenDe(ficha)}</p>
      {abierta && (
        <p>{ficha.luz} · riego cada {ficha.riego} días{ficha.descripcion ? `. ${ficha.descripcion}` : ''}</p>
      )}
      <div className={styles.botones}>
        <div><Boton variante={usar ? 'secundario' : 'principal'} onClick={() => onUsar(!usar)}>{usar ? 'No usarlos' : 'Usar estos valores'}</Boton></div>
        <div><Boton variante="secundario" onClick={() => setAbierta(!abierta)} aria-expanded={abierta}>{abierta ? 'Ocultar ficha' : 'Ver ficha'}</Boton></div>
      </div>
      {usar && <p className={styles.elegida} role="status">Sus mínimos y máximos se aplicarán al guardar.</p>}
    </section>
  )
}
