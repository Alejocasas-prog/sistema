import { query } from '@/lib/db.js';

// Obtener proveedores
export async function GET() {
  try {
    const result = await query(
      'SELECT * FROM proveedores WHERE activo = true ORDER BY nombre'
    );

    return new Response(JSON.stringify(result.rows), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (error) {
    console.error('Error obteniendo proveedores:', error);
    return new Response(JSON.stringify({ error: 'Error del servidor' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}

// Crear proveedor
export async function POST({ request }) {
  try {
    const { nombre, contacto, telefono, email, direccion } = await request.json();

    if (!nombre) {
      return new Response(JSON.stringify({ error: 'Nombre requerido' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    const result = await query(
      `INSERT INTO proveedores (nombre, contacto, telefono, email, direccion)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [nombre, contacto || null, telefono || null, email || null, direccion || null]
    );

    return new Response(JSON.stringify(result.rows[0]), {
      status: 201,
      headers: { 'Content-Type': 'application/json' }
    });

  } catch (error) {
    console.error('Error creando proveedor:', error);
    return new Response(JSON.stringify({ error: 'Error del servidor' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}
