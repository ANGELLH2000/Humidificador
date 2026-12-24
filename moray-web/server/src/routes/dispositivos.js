import { Router } from 'express'
import { emparejar, generarCodigo } from '../controllers/dispositivosController.js'
import { requiereSesion } from '../middleware/auth.js'

const router = Router()

router.post('/codigo', requiereSesion, generarCodigo)
router.post('/emparejar', emparejar)

export default router
