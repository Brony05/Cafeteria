import { Request, Response } from 'express';
import pool from '../config/database';
import { Producto } from '../interfaces/Producto';

// Obtener todos los productos
export const getProductos = async (req: Request, res: Response) => {
    try {
        console.log('🔍 getProductos: Consultando productos...');
        const [rows] = await pool.query('SELECT * FROM productos WHERE activo = TRUE ORDER BY nombre_producto');
        console.log('✅ getProductos: Productos obtenidos:', rows);
        
        res.json({
            mensaje: 'Productos obtenidos exitosamente',
            productos: rows
        });
    } catch (error) {
        console.error('❌ getProductos: Error:', error);
        res.status(500).json({ 
            mensaje: 'Error al obtener productos',
            error: error instanceof Error ? error.message : 'Error desconocido'
        });
    }
};

// Obtener producto por ID
export const getProductoById = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const [rows] = await pool.query('SELECT * FROM productos WHERE id_producto = ?', [id]);
        const productos = rows as Producto[];
        
        if (productos.length === 0) {
            return res.status(404).json({ mensaje: 'Producto no encontrado' });
        }
        
        res.json({
            mensaje: 'Producto encontrado',
            producto: productos[0]
        });
    } catch (error) {
        console.error('❌ getProductoById: Error:', error);
        res.status(500).json({ 
            mensaje: 'Error al obtener producto',
            error: error instanceof Error ? error.message : 'Error desconocido'
        });
    }
};

// Crear producto
export const createProducto = async (req: Request, res: Response) => {
    try {
        const { nombre_producto, precio, descripcion } = req.body;
        
        if (!nombre_producto || !precio) {
            return res.status(400).json({ mensaje: 'Nombre y precio son obligatorios' });
        }
        
        const [result] = await pool.execute(
            'INSERT INTO productos (nombre_producto, precio, descripcion) VALUES (?, ?, ?)',
            [nombre_producto, precio, descripcion || null]
        );
        
        res.status(201).json({
            mensaje: '✅ Producto creado exitosamente',
            id: (result as any).insertId
        });
    } catch (error) {
        console.error('❌ createProducto: Error:', error);
        res.status(500).json({ 
            mensaje: 'Error al crear producto',
            error: error instanceof Error ? error.message : 'Error desconocido'
        });
    }
};

// Actualizar producto
export const updateProducto = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const { nombre_producto, precio, descripcion, activo } = req.body;
        
        const [result] = await pool.execute(
            'UPDATE productos SET nombre_producto = ?, precio = ?, descripcion = ?, activo = ? WHERE id_producto = ?',
            [nombre_producto, precio, descripcion, activo !== undefined ? activo : true, id]
        );
        
        if ((result as any).affectedRows === 0) {
            return res.status(404).json({ mensaje: 'Producto no encontrado' });
        }
        
        res.json({ mensaje: '✅ Producto actualizado exitosamente' });
    } catch (error) {
        console.error('❌ updateProducto: Error:', error);
        res.status(500).json({ 
            mensaje: 'Error al actualizar producto',
            error: error instanceof Error ? error.message : 'Error desconocido'
        });
    }
};

// Eliminar producto (desactivar)
export const deleteProducto = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        
        const [result] = await pool.execute(
            'UPDATE productos SET activo = FALSE WHERE id_producto = ?',
            [id]
        );
        
        if ((result as any).affectedRows === 0) {
            return res.status(404).json({ mensaje: 'Producto no encontrado' });
        }
        
        res.json({ mensaje: '✅ Producto eliminado exitosamente' });
    } catch (error) {
        console.error('❌ deleteProducto: Error:', error);
        res.status(500).json({ 
            mensaje: 'Error al eliminar producto',
            error: error instanceof Error ? error.message : 'Error desconocido'
        });
    }
};