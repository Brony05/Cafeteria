import { Request, Response } from 'express';
import pool from '../config/database';

// Reporte de pedidos del día (con totales)
export const getReporteDia = async (req: Request, res: Response) => {
    try {
        console.log('🔍 getReporteDia: Generando reporte...');
        
        // Pedidos del día
        const [pedidos] = await pool.query(
            `SELECT p.*, e.nombre_estudiante, pr.nombre_producto, pr.precio, (p.cantidad * pr.precio) as total
             FROM pedidos p
             JOIN estudiantes e ON p.id_estudiante = e.id_estudiante
             JOIN productos pr ON p.id_producto = pr.id_producto
             WHERE DATE(p.fecha_pedido) = CURDATE() AND p.estado = 'activo'`
        );

        // Totales del día
        const [totales] = await pool.query(
            `SELECT 
                COUNT(*) as total_pedidos,
                SUM(p.cantidad) as total_productos,
                SUM(p.cantidad * pr.precio) as total_ventas
             FROM pedidos p
             JOIN productos pr ON p.id_producto = pr.id_producto
             WHERE DATE(p.fecha_pedido) = CURDATE() AND p.estado = 'activo'`
        );

        const totalesData = (totales as any[])[0] || { total_pedidos: 0, total_productos: 0, total_ventas: 0 };

        res.json({
            mensaje: 'Reporte del día',
            fecha: new Date().toLocaleDateString(),
            totales: totalesData,
            pedidos: pedidos || []
        });
    } catch (error) {
        console.error('❌ getReporteDia: Error:', error);
        res.status(500).json({ 
            mensaje: 'Error al generar reporte',
            error: error instanceof Error ? error.message : 'Error desconocido'
        });
    }
};

// Reporte por estudiante
export const getReporteEstudiante = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        
        const [pedidos] = await pool.query(
            `SELECT p.*, pr.nombre_producto, pr.precio, (p.cantidad * pr.precio) as total
             FROM pedidos p
             JOIN productos pr ON p.id_producto = pr.id_producto
             WHERE p.id_estudiante = ? AND p.estado = 'activo'
             ORDER BY p.fecha_pedido DESC`,
            [id]
        );

        const [totales] = await pool.query(
            `SELECT 
                COUNT(*) as total_pedidos,
                SUM(p.cantidad) as total_productos,
                SUM(p.cantidad * pr.precio) as total_gasto
             FROM pedidos p
             JOIN productos pr ON p.id_producto = pr.id_producto
             WHERE p.id_estudiante = ? AND p.estado = 'activo'`,
            [id]
        );

        const [estudiante] = await pool.query(
            'SELECT nombre_estudiante, carrera FROM estudiantes WHERE id_estudiante = ?',
            [id]
        );

        const totalesData = (totales as any[])[0] || { total_pedidos: 0, total_productos: 0, total_gasto: 0 };
        const estudianteData = (estudiante as any[])[0] || { nombre_estudiante: 'Desconocido', carrera: 'N/A' };

        res.json({
            mensaje: 'Reporte del estudiante',
            estudiante: estudianteData,
            totales: totalesData,
            pedidos: pedidos || []
        });
    } catch (error) {
        console.error('❌ getReporteEstudiante: Error:', error);
        res.status(500).json({ 
            mensaje: 'Error al generar reporte',
            error: error instanceof Error ? error.message : 'Error desconocido'
        });
    }
};

// Reporte de productos más vendidos
export const getReporteProductosTop = async (req: Request, res: Response) => {
    try {
        const [rows] = await pool.query(
            `SELECT 
                pr.nombre_producto,
                COUNT(*) as cantidad_pedidos,
                SUM(p.cantidad) as unidades_vendidas,
                SUM(p.cantidad * pr.precio) as total_ventas
             FROM pedidos p
             JOIN productos pr ON p.id_producto = pr.id_producto
             WHERE p.estado = 'activo'
             GROUP BY p.id_producto
             ORDER BY unidades_vendidas DESC
             LIMIT 10`
        );

        res.json({
            mensaje: 'Top 10 productos más vendidos',
            productos: rows || []
        });
    } catch (error) {
        console.error('❌ getReporteProductosTop: Error:', error);
        res.status(500).json({ 
            mensaje: 'Error al generar reporte',
            error: error instanceof Error ? error.message : 'Error desconocido'
        });
    }
};