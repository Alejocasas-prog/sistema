import { query } from '../../../../lib/db.js';

export async function GET({ params }) {
  try {
    const { id } = params;

    const result = await query(
      `SELECT 
        pi.*,
        pr.nombre as producto_nombre,
        pr.descripcion as producto_descripcion
      FROM pedido_items pi
      JOIN productos pr ON pi.producto_id = pr.id
      WHERE pi.pedido_id = $1
      ORDER BY pi.created_at`,
      [id]
    );

    return new Response(JSON.stringify(result.rows), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (error) {
    console.error('Error obteniendo items del pedido:', error);
    return new Response(JSON.stringify({ error: 'Error del servidor' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}
