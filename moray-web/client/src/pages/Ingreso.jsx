import { FormularioIngreso } from '../components/organismos'
import { PlantillaIngreso } from '../components/plantillas'

// Página Ingreso = la plantilla PlantillaIngreso con el organismo FormularioIngreso en su lugar.
export default function Ingreso({ alto, onEntrar }) {
  return (
    <PlantillaIngreso alto={alto}>
      <FormularioIngreso onEntrar={onEntrar} />
    </PlantillaIngreso>
  )
}
