import { Router } from 'express';
import { getAll, create, update, remove } from '../controllers/modelos.controller.js';
import authMiddleware from '../middleware/auth.middleware.js';
import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadsPath = path.join(__dirname, '../../uploads');
    cb(null, uploadsPath);
  },
  filename: (req, file, cb) => cb(null, Date.now() + path.extname(file.originalname)),
});

const upload = multer({ storage });

const router = Router();

router.get('/', authMiddleware, getAll);
router.post('/', authMiddleware, upload.single('imagen'), create);
router.put('/:id', authMiddleware, upload.single('imagen'), update);
router.delete('/:id', authMiddleware, remove);

export default router;