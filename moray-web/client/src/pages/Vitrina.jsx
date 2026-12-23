import { useState } from 'react'
import { Boton, Campo, Casilla, PuntoEstado, IconoCentral, IconoMaceta, Chip, EspacioLibre } from '../components/atomos'
import styles from './Vitrina.module.css'

// Vitrina de átomos: muestra cada átomo con sus variantes para revisarlos juntos.
export default function Vitrina() {
  const [correo, setCorreo] = useState('')
  const [recordar, setRecordar] = useState(true)

  return (
    <main className={styles.pagina}>
      <h1 className={styles.titulo}>Átomos de Moray</h1>
      <p className={styles.texto}>Las piezas más pequeñas de la web, con sus variantes.</p>

      <section className={styles.grilla}>
        <Tarjeta nombre="Boton">
          <Boton>Entrar</Boton>
          <Boton variante="secundario">Cancelar</Boton>
          <Boton variante="punteado">+ Agregar central</Boton>
        </Tarjeta>
        <Tarjeta nombre="Campo">
          <Campo type="email" placeholder="tucorreo@ejemplo.com" value={correo}
            onChange={(e) => setCorreo(e.target.value)} aria-label="Correo" />
          <Campo placeholder="Dato con error" invalido aria-label="Ejemplo con error" />
        </Tarjeta>
        <Tarjeta nombre="Casilla">
          <Casilla etiqueta="Recordarme" checked={recordar} onChange={(e) => setRecordar(e.target.checked)} />
        </Tarjeta>
        <Tarjeta nombre="PuntoEstado">
          <PuntoEstado estado="bien" tamano={14} />
          <PuntoEstado estado="atencion" tamano={14} />
          <PuntoEstado estado="problema" tamano={14} />
          <PuntoEstado estado="apagado" tamano={14} />
        </Tarjeta>
        <Tarjeta nombre="IconoCentral">
          <IconoCentral />
          <IconoCentral tamano={60} />
        </Tarjeta>
        <Tarjeta nombre="IconoMaceta">
          <IconoMaceta />
          <IconoMaceta tamano={44} conFondo />
        </Tarjeta>
        <Tarjeta nombre="Chip">
          <Chip>1 de 6</Chip>
          <Chip tono="brote">24 °C</Chip>
          <Chip tono="dato">55 %</Chip>
        </Tarjeta>
        <Tarjeta nombre="EspacioLibre">
          <div style={{ width: 100 }}><EspacioLibre /></div>
        </Tarjeta>
      </section>
    </main>
  )
}

function Tarjeta({ nombre, children }) {
  return (
    <article className={styles.tarjeta}>
      <div className={styles.muestra}>{children}</div>
      <code className={styles.nombre}>{`<${nombre} />`}</code>
    </article>
  )
}
