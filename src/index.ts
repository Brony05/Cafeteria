import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';

// Importar rutas
import estudianteRoutes from './routes/estudianteRoutes';
import productoRoutes from './routes/productoRoutes';
import pedidoRoutes from './routes/pedidoRoutes';
import reporteRoutes from './routes/reporteRoutes';

dotenv.config();

const app = express();
const PORT: number = parseInt(process.env.PORT || '3000', 10);

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, '../public')));

// Rutas de la API
app.use('/api/estudiantes', estudianteRoutes);
app.use('/api/productos', productoRoutes);
app.use('/api/pedidos', pedidoRoutes);
app.use('/api/reportes', reporteRoutes);

// Ruta principal
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, '../public/index.html'));
});

// Iniciar servidor
app.listen(PORT, '0.0.0.0', () => {
    console.log(`🚀 Servidor corriendo en http://localhost:${PORT}`);
    console.log(`📝 API Cafetería Universitaria`);
    console.log(`📋 Endpoints disponibles:`);
    console.log(`  GET  /api/estudiantes`);
    console.log(`  POST /api/estudiantes`);
    console.log(`  GET  /api/productos`);
    console.log(`  POST /api/productos`);
    console.log(`  GET  /api/pedidos`);
    console.log(`  POST /api/pedidos`);
    console.log(`  GET  /api/reportes/dia`);
});