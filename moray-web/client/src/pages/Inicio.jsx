import { Boton, IconoMaceta } from '../components/atomos'
import { AvisoPaso } from '../components/moleculas'
import { Ambiente, TarjetaCentral } from '../components/organismos'
import { PlantillaPanel } from '../components/plantillas'
import styles from './Inicio.module.css'

const AMBIENTES = [
  {
    nombre: 'Mi cuarto',
    centrales: [
      {
        nombre: 'Central 1',
        minutos: 1,
        macetas: [{ nombre: 'Helecho', planta: 'helecho', estado: 'bien' }],
      },
    ],
  },
]

const MENU_CON_SALIR = [
  { id: 'ambientes', texto: 'Ambientes' },
  { id: 'avisos', texto: 'Avisos' },
  { id: 'salir', texto: 'Salir' },
]

export default function Inicio({
  ambientes = AMBIENTES,
  alto,
  usuario,
  onSalir,
  onAgregarAmbiente,
  onAgregarMaceta,
  onAgregarCentral = () => {},
  onEntrar = () => {},
}) {
  const primeraCentral = ambientes[0]?.centrales?.[0]
  const espaciosLibres = primeraCentral
    ? Math.max(0, 6 - primeraCentral.macetas.length)
    : 0

  function elegirMenu(id) {
    if (id === 'salir') onSalir?.()
  }

  const subtitulo = ambientes.length
    ? usuario?.nombre
      ? `Hola, ${usuario.nombre}`
      : 'Tu primera central ya está conectada'
    : 'Bienvenido a Moray'

  return (
    <PlantillaPanel
      menuActivo="ambientes"
      menuOpciones={MENU_CON_SALIR}
      onMenu={elegirMenu}
      subtitulo={subtitulo}
      titulo="Tus ambientes"
      alto={alto}
      accion={
        ambientes.length > 0 ? (
          <Boton onClick={onAgregarAmbiente}>+ Agregar ambiente</Boton>
        ) : undefined
      }
    >
      {ambientes.length === 0 ? (
        <section className={`${styles.filaCompleta} ${styles.bienvenida}`}>
          <div className={styles.iconoPlanta}>
            <IconoMaceta planta="generica" tamano={48} animado={false} />
          </div>

          <h2 className={styles.tituloBienvenida}>
            Todavía no tienes ningún ambiente
          </h2>

          <p className={styles.descripcion}>
            Un ambiente es un lugar de tu casa, como tu cuarto o la sala. Ahí
            conectas una central y ella cuida hasta 6 macetas.
          </p>

          <div className={styles.pasos}>
            <div className={styles.paso}>
              <span className={styles.numero}>1</span>
              <p>
                <strong>Crea un ambiente</strong>
                <span>Ponle el nombre del lugar.</span>
              </p>
            </div>

            <div className={styles.paso}>
              <span className={styles.numero}>2</span>
              <p>
                <strong>Conecta tu central</strong>
                <span>Enchúfala y presiona su botón.</span>
              </p>
            </div>

            <div className={styles.paso}>
              <span className={styles.numero}>3</span>
              <p>
                <strong>Agrega tus macetas</strong>
                <span>Hasta 6 por central.</span>
              </p>
            </div>
          </div>

          <div className={styles.botonCrear}>
            <Boton onClick={onAgregarAmbiente}>+ Crear ambiente</Boton>
          </div>
        </section>
      ) : (
        <>
          {primeraCentral && espaciosLibres > 0 && (
            <div className={styles.filaCompleta}>
              <AvisoPaso
                texto={`agrega tus macetas a la ${primeraCentral.nombre}. Le quedan ${espaciosLibres} espacios.`}
                accion="Agregar maceta"
                onClick={onAgregarMaceta}
              />
            </div>
          )}

          {ambientes.map((ambiente) => {
            const centrales = ambiente.centrales ?? []
            const totalMacetas = centrales.reduce(
              (total, central) => total + (central.macetas?.length ?? 0),
              0,
            )
            const cantidadCentrales = centrales.length
            const resumen = `${cantidadCentrales} ${
              cantidadCentrales === 1 ? 'central' : 'centrales'
            } · ${totalMacetas} ${
              totalMacetas === 1 ? 'maceta' : 'macetas'
            }`

            return (
              <div className={styles.filaCompleta} key={ambiente.nombre}>
                <Ambiente
                  nombre={ambiente.nombre}
                  resumen={resumen}
                  onAgregarCentral={onAgregarCentral}
                >
                  {centrales.map((central) => (
                    <TarjetaCentral
                      key={central.nombre}
                      nombre={central.nombre}
                      minutos={central.minutos}
                      macetas={central.macetas}
                      onEntrar={onEntrar}
                    />
                  ))}
                </Ambiente>
              </div>
            )
          })}
        </>
      )}
    </PlantillaPanel>
  )
}
