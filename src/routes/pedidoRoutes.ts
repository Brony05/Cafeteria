import { Router } from 'express';
import {
    getPedidos,
    getPedidoById,
    createPedido,
    cancelarPedido,
    deletePedido,
    getPedidosHoy
} from '../controllers/pedidoController';

const router = Router();

router.get('/', getPedidos);
router.get('/hoy', getPedidosHoy);
router.get('/:id', getPedidoById);
router.post('/', createPedido);
router.put('/:id/cancelar', cancelarPedido);
router.delete('/:id', deletePedido);

export default router;