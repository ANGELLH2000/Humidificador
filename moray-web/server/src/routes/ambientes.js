import { Router } from 'express'
import { crearAmbiente, listarAmbientes } from '../controllers/ambientesController.js'
import { requiereSesion } from '../middleware/auth.js'

const router = Router()

router.get('/', requiereSesion, listarAmbientes)
router.post('/', requiereSesion, crearAmbiente)

export default router
