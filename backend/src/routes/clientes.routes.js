import { Router } from 'express';
import { getAll, getOne, create, update, remove } from '../controllers/clientes.controller.js';
import authMiddleware from '../middleware/auth.middleware.js';

const router = Router();

router.get('/', authMiddleware, getAll);
router.get('/:id', authMiddleware, getOne);
router.post('/', authMiddleware, create);
router.put('/:id', authMiddleware, update);
router.delete('/:id', authMiddleware, remove);

export default router;