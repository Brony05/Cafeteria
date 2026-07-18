import { Request, Response } from 'express';
import pool from '../config/database';
import { Pedido } from '../interfaces/Pedido';

// Obtener todos los pedidos activos
export const getPedidos = async (req: Request, res: Response) => {
    try {
        console.log('🔍 getPedidos: Consultando pedidos...');
        const [rows] = await pool.query(
            `SELECT p.*, e.nombre_estudiante, pr.nombre_producto, pr.precio 
             FROM pedidos p
             JOIN estudiantes e ON p.id_estudiante = e.id_estudiante
             JOIN productos pr ON p.id_producto = pr.id_producto
             WHERE p.estado = 'activo'
             ORDER BY p.fecha_pedido DESC`
        );
        console.log('✅ getPedidos: Pedidos obtenidos:', rows);
        
        res.json({
            mensaje: 'Pedidos obtenidos exitosamente',
            pedidos: rows
        });
    } catch (error) {
        console.error('❌ getPedidos: Error:', error);
        res.status(500).json({ 
            mensaje: 'Error al obtener pedidos',
            error: error instanceof Error ? error.message : 'Error desconocido'
        });
    }
};

// Obtener pedido por ID
export const getPedidoById = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const [rows] = await pool.query(
            `SELECT p.*, e.nombre_estudiante, pr.nombre_producto, pr.precio 
             FROM pedidos p
             JOIN estudiantes e ON p.id_estudiante = e.id_estudiante
             JOIN productos pr ON p.id_producto = pr.id_producto
             WHERE p.id_pedido = ?`,
            [id]
        );
        const pedidos = rows as Pedido[];
        
        if (pedidos.length === 0) {
            return res.status(404).json({ mensaje: 'Pedido no encontrado' });
        }
        
        res.json({
            mensaje: 'Pedido encontrado',
            pedido: pedidos[0]
        });
    } catch (error) {
        console.error('❌ getPedidoById: Error:', error);
        res.status(500).json({ 
            mensaje: 'Error al obtener pedido',
            error: error instanceof Error ? error.message : 'Error desconocido'
        });
    }
};

// Crear pedido
export const createPedido = async (req: Request, res: Response) => {
    try {
        const { id_estudiante, id_producto, cantidad } = req.body;
        
        if (!id_estudiante || !id_producto || !cantidad) {
            return res.status(400).json({ mensaje: 'Todos los campos son obligatorios' });
        }
        
        const [result] = await pool.execute(
            'INSERT INTO pedidos (id_estudiante, id_producto, cantidad) VALUES (?, ?, ?)',
            [id_estudiante, id_producto, cantidad]
        );
        
        res.status(201).json({
            mensaje: '✅ Pedido creado exitosamente',
            id: (result as any).insertId
        });
    } catch (error) {
        console.error('❌ createPedido: Error:', error);
        res.status(500).json({ 
            mensaje: 'Error al crear pedido',
            error: error instanceof Error ? error.message : 'Error desconocido'
        });
    }
};

// Cancelar pedido
export const cancelarPedido = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        
        const [result] = await pool.execute(
            'UPDATE pedidos SET estado = "cancelado" WHERE id_pedido = ?',
            [id]
        );
        
        if ((result as any).affectedRows === 0) {
            return res.status(404).json({ mensaje: 'Pedido no encontrado' });
        }
        
        res.json({ mensaje: '✅ Pedido cancelado exitosamente' });
    } catch (error) {
        console.error('❌ cancelarPedido: Error:', error);
        res.status(500).json({ 
            mensaje: 'Error al cancelar pedido',
            error: error instanceof Error ? error.message : 'Error desconocido'
        });
    }
};

// Eliminar pedido (físicamente)
export const deletePedido = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        
        const [result] = await pool.execute('DELETE FROM pedidos WHERE id_pedido = ?', [id]);
        
        if ((result as any).affectedRows === 0) {
            return res.status(404).json({ mensaje: 'Pedido no encontrado' });
        }
        
        res.json({ mensaje: '✅ Pedido eliminado exitosamente' });
    } catch (error) {
        console.error('❌ deletePedido: Error:', error);
        res.status(500).json({ 
            mensaje: 'Error al eliminar pedido',
            error: error instanceof Error ? error.message : 'Error desconocido'
        });
    }
};

// Obtener pedidos del día de hoy
export const getPedidosHoy = async (req: Request, res: Response) => {
    try {
        const [rows] = await pool.query(
            `SELECT p.*, e.nombre_estudiante, pr.nombre_producto, pr.precio 
             FROM pedidos p
             JOIN estudiantes e ON p.id_estudiante = e.id_estudiante
             JOIN productos pr ON p.id_producto = pr.id_producto
             WHERE DATE(p.fecha_pedido) = CURDATE() AND p.estado = 'activo'
             ORDER BY p.fecha_pedido DESC`
        );
        
        res.json({
            mensaje: 'Pedidos del día de hoy',
            total: (rows as any[]).length,
            pedidos: rows
        });
    } catch (error) {
        console.error('❌ getPedidosHoy: Error:', error);
        res.status(500).json({ 
            mensaje: 'Error al obtener pedidos del día',
            error: error instanceof Error ? error.message : 'Error desconocido'
        });
    }
};