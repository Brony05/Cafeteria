import { Request, Response } from 'express';
import pool from '../config/database';
import { Estudiante } from '../interfaces/Estudiante';

// Obtener todos los estudiantes
export const getEstudiantes = async (req: Request, res: Response) => {
    try {
        console.log('🔍 getEstudiantes: Consultando estudiantes...');
        const [rows] = await pool.query('SELECT * FROM estudiantes ORDER BY nombre_estudiante');
        console.log('✅ getEstudiantes: Estudiantes obtenidos:', rows);
        
        res.json({
            mensaje: 'Estudiantes obtenidos exitosamente',
            estudiantes: rows
        });
    } catch (error) {
        console.error('❌ getEstudiantes: Error:', error);
        res.status(500).json({ 
            mensaje: 'Error al obtener estudiantes',
            error: error instanceof Error ? error.message : 'Error desconocido'
        });
    }
};

// Obtener estudiante por ID
export const getEstudianteById = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const [rows] = await pool.query('SELECT * FROM estudiantes WHERE id_estudiante = ?', [id]);
        const estudiantes = rows as Estudiante[];
        
        if (estudiantes.length === 0) {
            return res.status(404).json({ mensaje: 'Estudiante no encontrado' });
        }
        
        res.json({
            mensaje: 'Estudiante encontrado',
            estudiante: estudiantes[0]
        });
    } catch (error) {
        console.error('❌ getEstudianteById: Error:', error);
        res.status(500).json({ 
            mensaje: 'Error al obtener estudiante',
            error: error instanceof Error ? error.message : 'Error desconocido'
        });
    }
};

// Crear estudiante
export const createEstudiante = async (req: Request, res: Response) => {
    try {
        const { nombre_estudiante, carrera, correo } = req.body;
        
        if (!nombre_estudiante || !carrera) {
            return res.status(400).json({ mensaje: 'Nombre y carrera son obligatorios' });
        }
        
        const [result] = await pool.execute(
            'INSERT INTO estudiantes (nombre_estudiante, carrera, correo) VALUES (?, ?, ?)',
            [nombre_estudiante, carrera, correo || null]
        );
        
        res.status(201).json({
            mensaje: '✅ Estudiante creado exitosamente',
            id: (result as any).insertId
        });
    } catch (error) {
        console.error('❌ createEstudiante: Error:', error);
        res.status(500).json({ 
            mensaje: 'Error al crear estudiante',
            error: error instanceof Error ? error.message : 'Error desconocido'
        });
    }
};

// Actualizar estudiante
export const updateEstudiante = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const { nombre_estudiante, carrera, correo } = req.body;
        
        const [result] = await pool.execute(
            'UPDATE estudiantes SET nombre_estudiante = ?, carrera = ?, correo = ? WHERE id_estudiante = ?',
            [nombre_estudiante, carrera, correo, id]
        );
        
        if ((result as any).affectedRows === 0) {
            return res.status(404).json({ mensaje: 'Estudiante no encontrado' });
        }
        
        res.json({ mensaje: '✅ Estudiante actualizado exitosamente' });
    } catch (error) {
        console.error('❌ updateEstudiante: Error:', error);
        res.status(500).json({ 
            mensaje: 'Error al actualizar estudiante',
            error: error instanceof Error ? error.message : 'Error desconocido'
        });
    }
};

// Eliminar estudiante
export const deleteEstudiante = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        
        const [result] = await pool.execute('DELETE FROM estudiantes WHERE id_estudiante = ?', [id]);
        
        if ((result as any).affectedRows === 0) {
            return res.status(404).json({ mensaje: 'Estudiante no encontrado' });
        }
        
        res.json({ mensaje: '✅ Estudiante eliminado exitosamente' });
    } catch (error) {
        console.error('❌ deleteEstudiante: Error:', error);
        res.status(500).json({ 
            mensaje: 'Error al eliminar estudiante',
            error: error instanceof Error ? error.message : 'Error desconocido'
        });
    }
};

// Obtener pedidos de un estudiante
export const getPedidosByEstudiante = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const [rows] = await pool.query(
            `SELECT p.*, pr.nombre_producto, pr.precio, e.nombre_estudiante 
             FROM pedidos p
             JOIN productos pr ON p.id_producto = pr.id_producto
             JOIN estudiantes e ON p.id_estudiante = e.id_estudiante
             WHERE p.id_estudiante = ? AND p.estado = 'activo'
             ORDER BY p.fecha_pedido DESC`,
            [id]
        );
        
        res.json({
            mensaje: 'Pedidos del estudiante',
            pedidos: rows
        });
    } catch (error) {
        console.error('❌ getPedidosByEstudiante: Error:', error);
        res.status(500).json({ 
            mensaje: 'Error al obtener pedidos',
            error: error instanceof Error ? error.message : 'Error desconocido'
        });
    }
};