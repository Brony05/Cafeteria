export interface Pedido {
    id_pedido?: number;
    id_estudiante: number;
    id_producto: number;
    cantidad: number;
    fecha_pedido?: Date;
    estado?: 'activo' | 'cancelado';
}