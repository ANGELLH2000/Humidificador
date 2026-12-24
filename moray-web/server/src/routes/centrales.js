import { Router } from 'express'
import { requiereSesion } from '../middleware/auth.js'
import { asignarCentral, listarCentralesNuevas, listarLecturasMaceta, renombrarCentral, eliminarCentral } from '../controllers/centralesController.js'

const router = Router()

router.use(requiereSesion)
router.get('/nuevas', listarCentralesNuevas)
router.get('/:id/macetas/:nombre/lecturas', listarLecturasMaceta)
router.patch('/:id/nombre', renombrarCentral)
router.patch('/:id', asignarCentral)
router.delete('/:id', eliminarCentral)

export default router
