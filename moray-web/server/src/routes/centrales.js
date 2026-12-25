import { Router } from 'express'
import { requiereSesion } from '../middleware/auth.js'
import { asignarCentral, listarCentralesNuevas, listarLecturasMaceta, renombrarCentral, eliminarCentral, editarMaceta } from '../controllers/centralesController.js'

const router = Router()

router.use(requiereSesion)
router.get('/nuevas', listarCentralesNuevas)
router.get('/:id/macetas/:nombre/lecturas', listarLecturasMaceta)
router.patch('/:id/nombre', renombrarCentral)
router.patch('/:id/macetas/:nombre', editarMaceta)
router.patch('/:id', asignarCentral)
router.delete('/:id', eliminarCentral)

export default router
