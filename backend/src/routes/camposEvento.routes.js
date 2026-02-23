import { Router } from 'express';
import { getByTipoEvento, create, update, remove } from '../controllers/camposEvento.controller.js';
import authMiddleware from '../middleware/auth.middleware.js';

const router = Router();

router.get('/tipo/:idTipo', authMiddleware, getByTipoEvento);
router.post('/', authMiddleware, create);
router.put('/:id', authMiddleware, update);
router.delete('/:id', authMiddleware, remove);

export default router;