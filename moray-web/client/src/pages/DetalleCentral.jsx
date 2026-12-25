import { useState } from 'react'
import { Boton, IconoCentral, PuntoEstado } from '../components/atomos'
import { LIMITES } from '../components/atomos/limites'
import { TarjetaMaceta } from '../components/moleculas'
import { MAX_MACETAS } from '../components/atomos/limites'
import FormularioEditarMaceta from '../components/organismos/FormularioEditarMaceta'
import FormularioEliminarCentral from '../components/organismos/FormularioEliminarCentral'
import FormularioNombreCentral from '../components/organismos/FormularioNombreCentral'
import { PlantillaPanel } from '../components/plantillas'
import styles from './DetalleCentral.module.css'

const MACETAS_EJEMPLO = [
  { nombre: 'Monstera', planta: 'monstera', estado: 'atencion', conectado: 'Sensores de suelo y aire', suelo: '21 %', aire: '55 %', agua: '—', notas: ['La tierra está seca: toca regar hoy.', 'La tierra bajó a 25 % ayer.', 'El aire está en 55 %.', 'Último riego hace 5 días.', 'Sensores conectados.'] },
  { nombre: 'Orquídea', planta: 'orquidea', estado: 'atencion', conectado: 'Humidificador y sensores', suelo: '39 %', aire: '64 %', agua: '12 %', notas: ['Al depósito le queda poca agua.', 'Niebla encendida hace 1 h.', 'El aire subió a 64 %.'] },
  { nombre: 'Helecho', planta: 'helecho', estado: 'bien', conectado: 'Humidificador y sensores', suelo: '48 %', aire: '71 %', agua: '62 %', nota: 'Niebla 10 min cada hora.' },
  { nombre: 'Albahaca', planta: 'generica', estado: 'bien', conectado: 'Sensores y luz', suelo: '44 %', aire: '58 %', agua: '—', nota: 'Recibió 6 h de luz hoy.' },
  { nombre: 'Cactus', planta: 'cactus', estado: 'bien', conectado: 'Sensor de suelo', suelo: '12 %', aire: '—', agua: '—', nota: 'Seco, como le gusta.' },
  { nombre: 'Peperomia', planta: 'generica', estado: 'bien', conectado: 'Sensor de suelo', suelo: '41 %', aire: '—', agua: '—', nota: 'Sin novedades.' },
]

export default function DetalleCentral({ ambiente = 'Piso 1', central = {}, menuOpciones, onMenu, alto, onVolver, onAbrirMaceta, onRenombrar, onEliminar, onEditarMaceta, fichas, onNuevaFicha }) {
  const [renombrando, setRenombrando] = useState(false)
  const [eliminando, setEliminando] = useState(false)
  const [editandoMaceta, setEditandoMaceta] = useState(null)
  const guardada = Boolean(central.id)
  const macetas = (guardada || central.macetas?.length ? central.macetas ?? [] : MACETAS_EJEMPLO).slice(0, central.capacidad ?? MAX_MACETAS)
  const capacidad = central.capacidad ?? MAX_MACETAS
  const minutos = Number.isFinite(central.minutos) ? central.minutos : null
  const enLinea = !guardada || (minutos !== null && minutos <= LIMITES.EstadoConexion.enLinea)
  const ultimaLectura = !guardada ? 'última lectura hace 12 s'
    : minutos === null ? 'sin lecturas todavía'
      : minutos < 1 ? 'última lectura hace menos de 1 min'
        : minutos < 60 ? `última lectura hace ${minutos} min`
          : minutos < 1440 ? `última lectura hace ${Math.round(minutos / 60)} h`
            : `última lectura hace ${Math.round(minutos / 1440)} ${Math.round(minutos / 1440) === 1 ? 'día' : 'días'}`
  const nombre = central.nombre || 'Central 1'

  return (
    <PlantillaPanel menuActivo="ambientes" menuOpciones={menuOpciones} onMenu={onMenu} alto={alto}>
      <section className={styles.detalle}>
        <nav className={styles.ruta} aria-label="Ruta">
          <button type="button" onClick={onVolver}>Ambientes</button>
          <span aria-hidden="true">›</span>
          <button type="button" onClick={onVolver}>{ambiente}</button>
          <span aria-hidden="true">›</span>
          <strong>{nombre}</strong>
        </nav>

        <header className={styles.cabecera} data-robot>
          <IconoCentral tamano={64} invertido />
          <div className={styles.infoCentral}>
            <p>{ambiente}</p>
            <h1>{nombre}</h1>
            <div className={styles.estado}>
              <PuntoEstado estado={enLinea ? 'bien' : 'apagado'} />
              <span><strong>{enLinea ? 'En línea' : 'Sin conexión'}</strong> · {macetas.length} de {capacidad} macetas · {ultimaLectura}</span>
            </div>
          </div>
          {(onRenombrar || onEliminar) && (
            <div className={styles.acciones}>
              {onRenombrar && <Boton variante="secundario" onClick={() => setRenombrando(true)}>Editar</Boton>}
              {onEliminar && <Boton variante="secundario" onClick={() => setEliminando(true)}>Eliminar</Boton>}
            </div>
          )}
        </header>

        <div className={styles.resumen}>
          <span>{macetas.length} de {capacidad} macetas conectadas a esta central</span>
        </div>

        <div className={styles.macetas}>
          {macetas.map((maceta, indice) => <TarjetaMaceta key={`${maceta.nombre}-${indice}`} maceta={maceta} onAbrir={onAbrirMaceta ? () => onAbrirMaceta(maceta) : undefined} onEditar={onEditarMaceta ? () => setEditandoMaceta(maceta) : undefined} />)}
        </div>

        {macetas.length < capacidad && (
          <p className={styles.libres}>
            {capacidad - macetas.length === 1 ? 'Queda 1 lugar libre' : `Quedan ${capacidad - macetas.length} lugares libres`} en esta central.
          </p>
        )}
      </section>
      {renombrando && <FormularioNombreCentral nombreActual={nombre} onClose={() => setRenombrando(false)} onGuardar={onRenombrar} />}
      {eliminando && <FormularioEliminarCentral nombre={nombre} onClose={() => setEliminando(false)} onEliminar={onEliminar} />}
      {editandoMaceta && <FormularioEditarMaceta maceta={editandoMaceta} fichas={fichas} onNuevaFicha={onNuevaFicha} onClose={() => setEditandoMaceta(null)} onGuardar={(cambios) => onEditarMaceta(editandoMaceta.nombre, cambios)} />}
    </PlantillaPanel>
  )
}
