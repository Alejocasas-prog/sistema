import { query, transaction } from '../../../../lib/db.js';

export async function PUT({ params, request }) {
  try {
    const { id } = params;
    const { estado } = await request.json();

    if (!estado) {
      return new Response(JSON.stringify({ error: 'Estado requerido' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    const result = await transaction(async (client) => {
      // Actualizar estado del pedido
      const pedidoResult = await client.query(
        'UPDATE pedidos SET estado = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2 RETURNING *',
        [estado, id]
      );

      if (pedidoResult.rows.length === 0) {
        throw new Error('Pedido no encontrado');
      }

      const pedido = pedidoResult.rows[0];

      // Si el pedido está listo, notificar al mesero
      if (estado === 'listo') {
        await client.query(
          `INSERT INTO notificaciones (tipo, destinatario_id, pedido_id, mensaje)
           VALUES ('pedido_listo', $1, $2, $3)`,
          [
            pedido.mesero_id,
            pedido.id,
            `Pedido #${pedido.id.substring(0, 8)} listo para servir - Mesa ${pedido.mesa_id}`
          ]
        );
      }

      // Si el pedido está entregado, liberar la mesa
      if (estado === 'entregado') {
        await client.query(
          'UPDATE mesas SET estado = $1 WHERE id = $2',
          ['disponible', pedido.mesa_id]
        );
      }

      return pedido;
    });

    return new Response(JSON.stringify(result), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });

  } catch (error) {
    console.error('Error actualizando estado del pedido:', error);
    return new Response(JSON.stringify({ error: error.message || 'Error del servidor' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}
