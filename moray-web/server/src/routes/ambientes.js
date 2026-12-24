import { Router } from 'express'
import { crearAmbiente, eliminarAmbiente, listarAmbientes, renombrarAmbiente } from '../controllers/ambientesController.js'
import { requiereSesion } from '../middleware/auth.js'

const router = Router()

router.get('/', requiereSesion, listarAmbientes)
router.post('/', requiereSesion, crearAmbiente)
router.patch('/:id', requiereSesion, renombrarAmbiente)
router.delete('/:id', requiereSesion, eliminarAmbiente)

export default router
