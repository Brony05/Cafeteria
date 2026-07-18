import pool from './config/database';

async function testConnection() {
    try {
        console.log('🔍 Probando conexión a MySQL...');
        const [rows] = await pool.query('SELECT 1 + 1 AS resultado');
        console.log('✅ Conexión exitosa:', rows);
        
        const [estudiantes] = await pool.query('SELECT * FROM estudiantes');
        console.log('📋 Estudiantes:', estudiantes);
        
        process.exit(0);
    } catch (error) {
        console.error('❌ Error:', error);
        process.exit(1);
    }
}

testConnection();