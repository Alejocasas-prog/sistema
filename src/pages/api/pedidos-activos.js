import { query } from '@/lib/db.js';
import { extractUser } from '@/lib/auth.js';

export async function GET({ request }) {
  try {
    const user = await extractUser(request);
    if (!user) {
      return new Response(JSON.stringify({ error: 'No autorizado' }), {
        status: 401,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    // Obtener pedidos activos (no finalizados ni cancelados)
    const result = await query(
      `SELECT 
        p.id,
        p.mesa_id,
        p.estado,
        p.total,
        p.created_at,
        m.numero as mesa_numero,
        json_agg(
          json_build_object(
            'id', pi.id,
            'producto_nombre', pr.nombre,
            'cantidad', pi.cantidad,
            'precio', pi.precio_unitario,
            'subtotal', pi.subtotal,
            'estado', pi.estado
          )
        ) as items
      FROM pedidos p
      JOIN mesas m ON p.mesa_id = m.id
      LEFT JOIN pedido_items pi ON p.id = pi.pedido_id
      LEFT JOIN productos pr ON pi.producto_id = pr.id
      WHERE p.mesero_id = $1 AND p.estado IN ('pendiente', 'en_preparacion', 'listo')
      GROUP BY p.id, p.mesa_id, p.estado, p.total, p.created_at, m.numero
      ORDER BY p.created_at DESC`,
      [user.id]
    );

    return new Response(JSON.stringify(result.rows), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });

  } catch (error) {
    console.error('Error obteniendo pedidos activos:', error);
    return new Response(JSON.stringify({ error: 'Error del servidor' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}
