import pg from 'pg';
import * as dotenv from 'dotenv';

dotenv.config();

const { Pool } = pg;

const pool = new Pool({
  user: 'restaurant_user',
  host: 'localhost',
  database: 'restaurant_db',
  password: 'admin123',
  port: 5432
});

async function updatePrices() {
  const client = await pool.connect();
  
  try {
    console.log('🔄 Actualizando precios a pesos colombianos...');
    
    // Actualizar precios de productos a valores realistas en COP
    await client.query(`
      UPDATE productos SET precio = 
        CASE 
          WHEN nombre LIKE '%Patacón%' THEN 18000
          WHEN nombre LIKE '%Bandeja%' THEN 28000
          WHEN nombre LIKE '%Arepa%' THEN 12000
          WHEN nombre LIKE '%Sancocho%' THEN 22000
          WHEN nombre LIKE '%Empanada%' THEN 3500
          WHEN nombre LIKE '%Tamales%' THEN 8000
          WHEN nombre LIKE '%Lechona%' THEN 25000
          WHEN nombre LIKE '%Ajiaco%' THEN 20000
          WHEN nombre LIKE '%Chicharrón%' THEN 15000
          WHEN nombre LIKE '%Arroz%' THEN 32000
          ELSE precio * 4000
        END
      WHERE disponible = true;
    `);
    
    const result = await client.query('SELECT nombre, precio FROM productos ORDER BY nombre');
    
    console.log('\n✅ Precios actualizados:\n');
    result.rows.forEach(row => {
      const precioFormateado = new Intl.NumberFormat('es-CO', {
        style: 'currency',
        currency: 'COP',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0
      }).format(row.precio);
      console.log(`   ${row.nombre}: ${precioFormateado}`);
    });
    
    console.log('\n🎉 Actualización completada exitosamente!');
    
  } catch (error) {
    console.error('❌ Error actualizando precios:', error);
  } finally {
    client.release();
    await pool.end();
  }
}

updatePrices();
