import { AvisoPaso } from '../components/moleculas'
import { FormularioRegistro } from '../components/organismos'
import { PlantillaIngreso } from '../components/plantillas'
import styles from './Ingreso.module.css'

// Página Registro = la plantilla PlantillaIngreso con el organismo FormularioRegistro.
// Es la misma pantalla partida en dos que el ingreso; solo cambia el formulario.
export default function Registro({ alto, aviso, ...formulario }) {
  return (
    <PlantillaIngreso alto={alto}>
      <div className={styles.columna}>
        {aviso && <AvisoPaso titulo={aviso.titulo} texto={aviso.texto} accion={aviso.accion} onClick={aviso.onClick} />}
        <FormularioRegistro {...formulario} />
      </div>
    </PlantillaIngreso>
  )
}
