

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
    <></>
  )
}
