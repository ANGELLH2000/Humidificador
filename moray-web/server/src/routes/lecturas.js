import { Router } from 'express'
import { recibirLectura } from '../controllers/lecturasController.js'

const router = Router()

router.post('/', recibirLectura)

export default router
