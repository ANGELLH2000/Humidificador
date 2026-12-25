import { Router } from 'express'
import { requiereSesion } from '../middleware/auth.js'
import { listarAvisos } from '../controllers/avisosController.js'

const router = Router()

router.use(requiereSesion)
router.get('/', listarAvisos)

export default router
