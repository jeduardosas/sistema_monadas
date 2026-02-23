import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import 'dotenv/config';

import authRoutes from './routes/auth.routes.js';
import clientesRoutes from './routes/clientes.routes.js';
import pedidosRoutes from './routes/pedidos.routes.js';
import modelosRoutes from './routes/modelos.routes.js';
import paquetesRoutes from './routes/paquetes.routes.js';
import tiposEventoRoutes from './routes/tiposEvento.routes.js';
import camposEventoRoutes from './routes/camposEvento.routes.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

app.use(cors({
  origin: '*'
}));
app.use(express.json());
const uploadsPath = path.join(process.cwd(), 'uploads');
console.log('Ruta uploads:', uploadsPath);
app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));

app.use('/api/auth', authRoutes);
app.use('/api/clientes', clientesRoutes);
app.use('/api/pedidos', pedidosRoutes);
app.use('/api/modelos', modelosRoutes);
app.use('/api/paquetes', paquetesRoutes);
app.use('/api/tipos-evento', tiposEventoRoutes);
app.use('/api/campos-evento', camposEventoRoutes);

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
});