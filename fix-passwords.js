import bcrypt from 'bcrypt';
import pg from 'pg';
import dotenv from 'dotenv';

dotenv.config();

const { Pool } = pg;
const pool = new Pool({
  connectionString: process.env.DATABASE_URL
});

async function fixPasswords() {
  try {
    // Generar el hash correcto para 'admin123'
    const password = 'admin123';
    const hash = await bcrypt.hash(password, 10);
    
    console.log('🔑 Hash generado para "admin123":', hash);
    
    // Actualizar todos los usuarios con el hash correcto
    const result = await pool.query(
      `UPDATE usuarios SET password_hash = $1 WHERE email IN (
        'admin@restaurant.com',
        'juan.mesero@restaurant.com',
        'maria.mesero@restaurant.com',
        'carlos.cocina@restaurant.com',
        'ana.caja@restaurant.com'
      )`,
      [hash]
    );
    
    console.log('✅ Contraseñas actualizadas:', result.rowCount, 'usuarios');
    
    // Verificar usuarios
    const users = await pool.query('SELECT nombre, email, rol FROM usuarios ORDER BY rol');
    console.log('\n📋 Usuarios en la base de datos:');
    users.rows.forEach(user => {
      console.log(`  - ${user.nombre} (${user.email}) - Rol: ${user.rol}`);
    });
    
    console.log('\n✅ Todos los usuarios tienen contraseña: admin123');
    
  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await pool.end();
  }
}

fixPasswords();
