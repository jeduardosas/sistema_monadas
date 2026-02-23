import { Router } from 'express';
import { getAll, getOne, create, update, remove, getResumen, getEntregasSemana, registrarPago } from '../controllers/pedidos.controller.js';
import authMiddleware from '../middleware/auth.middleware.js';

const router = Router();

router.get('/resumen', authMiddleware, getResumen);
router.get('/semana', authMiddleware, getEntregasSemana);
router.get('/', authMiddleware, getAll);
router.post('/', authMiddleware, create);
router.patch('/:id/pago', authMiddleware, registrarPago);
router.get('/:id', authMiddleware, getOne);
router.put('/:id', authMiddleware, update);
router.delete('/:id', authMiddleware, remove);

export default router;