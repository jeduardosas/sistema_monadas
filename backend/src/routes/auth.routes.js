import { Router } from 'express';
import { login, crearUsuarioInicial } from '../controllers/auth.controller.js';

const router = Router();

router.post('/login', login);
router.post('/setup', crearUsuarioInicial);

export default router;