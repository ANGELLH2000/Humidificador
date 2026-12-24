import { Router } from 'express'
import { requiereSesion } from '../middleware/auth.js'
import { asignarCentral, listarCentralesNuevas } from '../controllers/centralesController.js'

const router = Router()

router.use(requiereSesion)
router.get('/nuevas', listarCentralesNuevas)
router.patch('/:id', asignarCentral)

export default router
