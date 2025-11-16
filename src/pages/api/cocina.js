import { query } from '@/lib/db.js';

// Obtener órdenes de cocina
export async function GET({ url }) {
  try {
    const estado = url.searchParams.get('estado') || 'pendiente,en_preparacion';
    const estados = estado.split(',').map(e => `'${e}'`).join(',');

    const result = await query(
      `SELECT 
        pi.id,
        pi.pedido_id,
        pi.producto_id,
        pi.cantidad,
        pi.observaciones,
        pi.estado,
        pi.created_at,
        pr.nombre as producto_nombre,
        pr.tiempo_preparacion,
        p.mesa_id,
        m.numero as mesa_numero
      FROM pedido_items pi
      JOIN productos pr ON pi.producto_id = pr.id
      JOIN pedidos p ON pi.pedido_id = p.id
      JOIN mesas m ON p.mesa_id = m.id
      WHERE pi.estado IN (${estados})
      ORDER BY pi.created_at ASC`
    );

    return new Response(JSON.stringify(result.rows), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (error) {
    console.error('Error obteniendo órdenes de cocina:', error);
    return new Response(JSON.stringify({ error: 'Error del servidor' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}

// Actualizar estado de item
export async function PUT({ request }) {
  try {
    const { id, estado } = await request.json();

    if (!id || !estado) {
      return new Response(JSON.stringify({ error: 'ID y estado requeridos' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    const result = await query(
      'UPDATE pedido_items SET estado = $1 WHERE id = $2 RETURNING *',
      [estado, id]
    );

    if (result.rows.length === 0) {
      return new Response(JSON.stringify({ error: 'Item no encontrado' }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    // Verificar si todos los items del pedido están listos
    if (estado === 'listo') {
      const pedidoId = result.rows[0].pedido_id;
      
      const pendientes = await query(
        "SELECT COUNT(*) as count FROM pedido_items WHERE pedido_id = $1 AND estado != 'listo'",
        [pedidoId]
      );

      // Si todos los items están listos, actualizar el pedido
      if (parseInt(pendientes.rows[0].count) === 0) {
        await query(
          "UPDATE pedidos SET estado = 'listo' WHERE id = $1",
          [pedidoId]
        );

        // Notificar al mesero
        const pedido = await query(
          'SELECT mesero_id, mesa_id FROM pedidos WHERE id = $1',
          [pedidoId]
        );

        if (pedido.rows.length > 0) {
          await query(
            `INSERT INTO notificaciones (tipo, destinatario_id, pedido_id, mensaje)
             VALUES ('pedido_listo', $1, $2, $3)`,
            [
              pedido.rows[0].mesero_id,
              pedidoId,
              `Pedido #${pedidoId.substring(0, 8)} listo - Mesa ${pedido.rows[0].mesa_id}`
            ]
          );
        }
      }
    }

    return new Response(JSON.stringify(result.rows[0]), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });

  } catch (error) {
    console.error('Error actualizando item:', error);
    return new Response(JSON.stringify({ error: 'Error del servidor' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}
