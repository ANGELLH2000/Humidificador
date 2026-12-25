import { Router } from 'express'
import { anunciar, emparejar, generarCodigo } from '../controllers/dispositivosController.js'
import { requiereSesion } from '../middleware/auth.js'

const router = Router()

router.post('/codigo', requiereSesion, generarCodigo)
router.post('/emparejar', emparejar)
router.post('/reglas', anunciar)

export default router
