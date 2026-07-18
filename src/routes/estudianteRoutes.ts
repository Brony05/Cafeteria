import { Router } from 'express';
import {
    getEstudiantes,
    getEstudianteById,
    createEstudiante,
    updateEstudiante,
    deleteEstudiante,
    getPedidosByEstudiante
} from '../controllers/estudianteController';

const router = Router();

router.get('/', getEstudiantes);
router.get('/:id', getEstudianteById);
router.get('/:id/pedidos', getPedidosByEstudiante);
router.post('/', createEstudiante);
router.put('/:id', updateEstudiante);
router.delete('/:id', deleteEstudiante);

export default router;