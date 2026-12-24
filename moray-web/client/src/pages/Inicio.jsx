import { Boton } from '../components/atomos'
import { AvisoPaso } from '../components/moleculas'
import { Ambiente, TarjetaCentral } from '../components/organismos'
import { PlantillaPanel } from '../components/plantillas'

// Datos de ejemplo. Más adelante llegarán del servidor de Moray.
const AMBIENTES = [
  {
    nombre: 'Mi cuarto',
    centrales: [
      { nombre: 'Central 1', minutos: 1, macetas: [{ nombre: 'Helecho', planta: 'helecho', estado: 'bien' }] },
    ],
  },
]

const MENU_CON_SALIR = [
  { id: 'ambientes', texto: 'Ambientes' },
  { id: 'avisos', texto: 'Avisos' },
  { id: 'salir', texto: 'Salir' },
]

// Página Inicio = la plantilla PlantillaPanel llena con datos: un aviso del siguiente paso y
// un organismo Ambiente por cada lugar de la casa, con una TarjetaCentral por cada central.
// Con onSalir el menú suma la opción «Salir». usuario (opcional) pone su nombre en el saludo.
export default function Inicio({ ambientes = AMBIENTES, alto, usuario, onSalir }) {
  const primera = ambientes[0]?.centrales[0]
  const libres = primera ? 6 - primera.macetas.length : 0
  return (
    <PlantillaPanel
      alto={alto}
      menuOpciones={onSalir ? MENU_CON_SALIR : undefined}
      onMenu={(id) => id === 'salir' && onSalir?.()}
      subtitulo={usuario?.nombre ? `Hola, ${usuario.nombre}` : 'Tu primera central ya está conectada'}
      titulo="Tus ambientes"
      accion={<Boton>+ Agregar ambiente</Boton>}
    >
      {primera && libres > 0 && (
        <AvisoPaso texto={`agrega tus macetas a la ${primera.nombre}. Le quedan ${libres} espacios.`} accion="Agregar maceta" />
      )}
      {ambientes.map((a) => (
        <Ambiente key={a.nombre} nombre={a.nombre} onAgregarCentral={() => {}}>
          {a.centrales.map((c) => (
            <TarjetaCentral key={c.nombre} nombre={c.nombre} minutos={c.minutos} macetas={c.macetas} onEntrar={() => {}} />
          ))}
        </Ambiente>
      ))}
    </PlantillaPanel>
  )
}
