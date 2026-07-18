import { Router } from 'express';
import {
    getReporteDia,
    getReporteEstudiante,
    getReporteProductosTop
} from '../controllers/reporteController';

const router = Router();

router.get('/dia', getReporteDia);
router.get('/estudiante/:id', getReporteEstudiante);
router.get('/productos-top', getReporteProductosTop);

export default router;