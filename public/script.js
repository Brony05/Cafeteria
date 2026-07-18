const API_URL = `http://${window.location.hostname}:3000/api`;

// ============ TABS ============
document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
        document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
        
        btn.classList.add('active');
        document.getElementById(`tab${btn.dataset.tab.charAt(0).toUpperCase() + btn.dataset.tab.slice(1)}`).classList.add('active');
        
        // Cargar datos según pestaña
        const tab = btn.dataset.tab;
        if (tab === 'pedidos') cargarPedidos();
        else if (tab === 'estudiantes') cargarEstudiantes();
        else if (tab === 'productos') cargarProductos();
    });
});

// ============ CARGAR DATOS ============
async function cargarPedidos() {
    try {
        const response = await fetch(`${API_URL}/pedidos`);
        const data = await response.json();
        
        const container = document.getElementById('listaPedidos');
        if (data.pedidos.length === 0) {
            container.innerHTML = '<p>No hay pedidos activos</p>';
            return;
        }
        
        let html = '<div class="card"><table><thead><tr>';
        html += '<th>ID</th><th>Estudiante</th><th>Producto</th><th>Cantidad</th><th>Total</th><th>Fecha</th><th>Acciones</th>';
        html += '</tr></thead><tbody>';
        
        data.pedidos.forEach(p => {
            const total = p.cantidad * p.precio;
            html += `<tr>
                <td>${p.id_pedido}</td>
                <td>${p.nombre_estudiante}</td>
                <td>${p.nombre_producto}</td>
                <td>${p.cantidad}</td>
                <td>$${total.toFixed(2)}</td>
                <td>${new Date(p.fecha_pedido).toLocaleDateString()}</td>
                <td>
                    <button class="btn-cancelar" onclick="cancelarPedido(${p.id_pedido})">Cancelar</button>
                    <button class="btn-eliminar" onclick="eliminarPedido(${p.id_pedido})">Eliminar</button>
                </td>
            </tr>`;
        });
        
        html += '</tbody></table></div>';
        container.innerHTML = html;
        
        // Actualizar resumen
        actualizarResumen();
    } catch (error) {
        console.error('Error:', error);
    }
}

async function cargarEstudiantes() {
    try {
        const response = await fetch(`${API_URL}/estudiantes`);
        const data = await response.json();
        
        const container = document.getElementById('listaEstudiantes');
        if (data.estudiantes.length === 0) {
            container.innerHTML = '<p>No hay estudiantes registrados</p>';
            return;
        }
        
        let html = '<div class="card"><table><thead><tr>';
        html += '<th>ID</th><th>Nombre</th><th>Carrera</th><th>Correo</th><th>Acciones</th>';
        html += '</tr></thead><tbody>';
        
        data.estudiantes.forEach(e => {
            html += `<tr>
                <td>${e.id_estudiante}</td>
                <td>${e.nombre_estudiante}</td>
                <td>${e.carrera}</td>
                <td>${e.correo || '-'}</td>
                <td>
                    <button class="btn-eliminar" onclick="eliminarEstudiante(${e.id_estudiante})">Eliminar</button>
                </td>
            </tr>`;
        });
        
        html += '</tbody></table></div>';
        container.innerHTML = html;
        
        // Actualizar selects
        actualizarSelects();
    } catch (error) {
        console.error('Error:', error);
    }
}

async function cargarProductos() {
    try {
        const response = await fetch(`${API_URL}/productos`);
        const data = await response.json();
        
        const container = document.getElementById('listaProductos');
        if (data.productos.length === 0) {
            container.innerHTML = '<p>No hay productos disponibles</p>';
            return;
        }
        
        let html = '<div class="card"><table><thead><tr>';
        html += '<th>ID</th><th>Nombre</th><th>Precio</th><th>Descripción</th><th>Acciones</th>';
        html += '</tr></thead><tbody>';
        
        data.productos.forEach(p => {
            html += `<tr>
                <td>${p.id_producto}</td>
                <td>${p.nombre_producto}</td>
                <td>$${parseFloat(p.precio).toFixed(2)}</td>
                <td>${p.descripcion || '-'}</td>
                <td>
                    <button class="btn-eliminar" onclick="eliminarProducto(${p.id_producto})">Eliminar</button>
                </td>
            </tr>`;
        });
        
        html += '</tbody></table></div>';
        container.innerHTML = html;
        
        // Actualizar selects
        actualizarSelects();
    } catch (error) {
        console.error('Error:', error);
    }
}

async function actualizarResumen() {
    try {
        const response = await fetch(`${API_URL}/reportes/dia`);
        const data = await response.json();
        
        document.getElementById('totalPedidos').textContent = data.totales?.total_pedidos || 0;
        document.getElementById('totalVentas').textContent = `$${parseFloat(data.totales?.total_ventas || 0).toFixed(2)}`;
    } catch (error) {
        console.error('Error:', error);
    }
}

async function actualizarSelects() {
    try {
        // Estudiantes
        const responseEst = await fetch(`${API_URL}/estudiantes`);
        const dataEst = await responseEst.json();
        const selectEst = document.getElementById('selectEstudiante');
        selectEst.innerHTML = '<option value="">Selecciona Estudiante</option>';
        dataEst.estudiantes.forEach(e => {
            selectEst.innerHTML += `<option value="${e.id_estudiante}">${e.nombre_estudiante}</option>`;
        });
        
        // Productos
        const responseProd = await fetch(`${API_URL}/productos`);
        const dataProd = await responseProd.json();
        const selectProd = document.getElementById('selectProducto');
        selectProd.innerHTML = '<option value="">Selecciona Producto</option>';
        dataProd.productos.forEach(p => {
            selectProd.innerHTML += `<option value="${p.id_producto}">${p.nombre_producto} - $${parseFloat(p.precio).toFixed(2)}</option>`;
        });
    } catch (error) {
        console.error('Error:', error);
    }
}

// ============ FORMULARIOS ============

// Nuevo Pedido
document.getElementById('formPedido').addEventListener('submit', async (e) => {
    e.preventDefault();
    const id_estudiante = document.getElementById('selectEstudiante').value;
    const id_producto = document.getElementById('selectProducto').value;
    const cantidad = document.getElementById('cantidadPedido').value;
    
    try {
        const response = await fetch(`${API_URL}/pedidos`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id_estudiante, id_producto, cantidad: parseInt(cantidad) })
        });
        
        if (response.ok) {
            alert('✅ Pedido creado exitosamente');
            document.getElementById('formPedido').reset();
            cargarPedidos();
        }
    } catch (error) {
        alert('❌ Error al crear pedido');
        console.error(error);
    }
});

// Nuevo Estudiante
document.getElementById('formEstudiante').addEventListener('submit', async (e) => {
    e.preventDefault();
    const nombre_estudiante = document.getElementById('nombreEstudiante').value;
    const carrera = document.getElementById('carreraEstudiante').value;
    const correo = document.getElementById('correoEstudiante').value;
    
    try {
        const response = await fetch(`${API_URL}/estudiantes`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ nombre_estudiante, carrera, correo })
        });
        
        if (response.ok) {
            alert('✅ Estudiante creado exitosamente');
            document.getElementById('formEstudiante').reset();
            cargarEstudiantes();
        }
    } catch (error) {
        alert('❌ Error al crear estudiante');
        console.error(error);
    }
});

// Nuevo Producto
document.getElementById('formProducto').addEventListener('submit', async (e) => {
    e.preventDefault();
    const nombre_producto = document.getElementById('nombreProducto').value;
    const precio = parseFloat(document.getElementById('precioProducto').value);
    const descripcion = document.getElementById('descripcionProducto').value;
    
    try {
        const response = await fetch(`${API_URL}/productos`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ nombre_producto, precio, descripcion })
        });
        
        if (response.ok) {
            alert('✅ Producto creado exitosamente');
            document.getElementById('formProducto').reset();
            cargarProductos();
        }
    } catch (error) {
        alert('❌ Error al crear producto');
        console.error(error);
    }
});

// ============ ACCIONES ============

async function cancelarPedido(id) {
    if (!confirm(`¿Cancelar pedido #${id}?`)) return;
    
    try {
        const response = await fetch(`${API_URL}/pedidos/${id}/cancelar`, {
            method: 'PUT'
        });
        
        if (response.ok) {
            alert('✅ Pedido cancelado');
            cargarPedidos();
        }
    } catch (error) {
        alert('❌ Error al cancelar pedido');
        console.error(error);
    }
}

async function eliminarPedido(id) {
    if (!confirm(`¿Eliminar pedido #${id}?`)) return;
    
    try {
        const response = await fetch(`${API_URL}/pedidos/${id}`, {
            method: 'DELETE'
        });
        
        if (response.ok) {
            alert('✅ Pedido eliminado');
            cargarPedidos();
        }
    } catch (error) {
        alert('❌ Error al eliminar pedido');
        console.error(error);
    }
}

async function eliminarEstudiante(id) {
    if (!confirm(`¿Eliminar estudiante #${id}?`)) return;
    
    try {
        const response = await fetch(`${API_URL}/estudiantes/${id}`, {
            method: 'DELETE'
        });
        
        if (response.ok) {
            alert('✅ Estudiante eliminado');
            cargarEstudiantes();
        }
    } catch (error) {
        alert('❌ Error al eliminar estudiante');
        console.error(error);
    }
}

async function eliminarProducto(id) {
    if (!confirm(`¿Eliminar producto #${id}?`)) return;
    
    try {
        const response = await fetch(`${API_URL}/productos/${id}`, {
            method: 'DELETE'
        });
        
        if (response.ok) {
            alert('✅ Producto eliminado');
            cargarProductos();
        }
    } catch (error) {
        alert('❌ Error al eliminar producto');
        console.error(error);
    }
}

// ============ REPORTES ============

async function cargarReporteDia() {
    try {
        const response = await fetch(`${API_URL}/reportes/dia`);
        const data = await response.json();
        
        const container = document.getElementById('reporteResultado');
        let html = `<div class="card">
            <h3>📊 Reporte del Día</h3>
            <p><strong>Fecha:</strong> ${data.fecha}</p>
            <p><strong>Total Pedidos:</strong> ${data.totales?.total_pedidos || 0}</p>
            <p><strong>Total Productos:</strong> ${data.totales?.total_productos || 0}</p>
            <p><strong>Total Ventas:</strong> $${parseFloat(data.totales?.total_ventas || 0).toFixed(2)}</p>
            <h4>Detalle de Pedidos</h4>
            <table><thead><tr>
                <th>Estudiante</th><th>Producto</th><th>Cantidad</th><th>Total</th>
            </tr></thead><tbody>`;
        
        data.pedidos.forEach(p => {
            html += `<tr>
                <td>${p.nombre_estudiante}</td>
                <td>${p.nombre_producto}</td>
                <td>${p.cantidad}</td>
                <td>$${parseFloat(p.total || 0).toFixed(2)}</td>
            </tr>`;
        });
        
        html += '</tbody></table></div>';
        container.innerHTML = html;
    } catch (error) {
        console.error('Error:', error);
    }
}

async function cargarTopProductos() {
    try {
        const response = await fetch(`${API_URL}/reportes/productos-top`);
        const data = await response.json();
        
        const container = document.getElementById('reporteResultado');
        let html = `<div class="card">
            <h3>🏆 Top 10 Productos más Vendidos</h3>
            <table><thead><tr>
                <th>#</th><th>Producto</th><th>Pedidos</th><th>Unidades</th><th>Total Ventas</th>
            </tr></thead><tbody>`;
        
        data.productos.forEach((p, index) => {
            html += `<tr>
                <td>${index + 1}</td>
                <td>${p.nombre_producto}</td>
                <td>${p.cantidad_pedidos}</td>
                <td>${p.unidades_vendidas}</td>
                <td>$${parseFloat(p.total_ventas || 0).toFixed(2)}</td>
            </tr>`;
        });
        
        html += '</tbody></table></div>';
        container.innerHTML = html;
    } catch (error) {
        console.error('Error:', error);
    }
}

// ============ INICIALIZAR ============
document.addEventListener('DOMContentLoaded', () => {
    cargarPedidos();
    cargarEstudiantes();
    cargarProductos();
    actualizarSelects();
});