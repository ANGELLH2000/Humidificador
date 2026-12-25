import { Router } from 'express'
import { requiereSesion } from '../middleware/auth.js'
import { crearFicha, listarFichas } from '../controllers/fichasController.js'

const router = Router()

router.use(requiereSesion)
router.get('/', listarFichas)
router.post('/', crearFicha)

export default router
