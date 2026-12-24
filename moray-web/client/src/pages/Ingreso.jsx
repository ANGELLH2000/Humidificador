import { AvisoPaso } from '../components/moleculas'
import { FormularioIngreso } from '../components/organismos'
import { PlantillaIngreso } from '../components/plantillas'
import styles from './Ingreso.module.css'

// Página Ingreso = la plantilla PlantillaIngreso con el organismo FormularioIngreso en su lugar.
// aviso (opcional) muestra un AvisoPaso encima del formulario: por ejemplo, que no hay servidor.
export default function Ingreso({ alto, aviso, ...formulario }) {
  return (
    <PlantillaIngreso alto={alto}>
      <div className={styles.columna}>
        {aviso && <AvisoPaso titulo={aviso.titulo} texto={aviso.texto} accion={aviso.accion} onClick={aviso.onClick} />}
        <FormularioIngreso {...formulario} />
      </div>
    </PlantillaIngreso>
  )
}
