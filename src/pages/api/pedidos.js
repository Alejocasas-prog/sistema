import { query, transaction } from '@/lib/db.js';
import { extractUser } from '@/lib/auth.js';

// Obtener todos los pedidos o por estado
export async function GET({ url }) {
  try {
    const estado = url.searchParams.get('estado');
    const mesaId = url.searchParams.get('mesa_id');

    let queryText = `
      SELECT 
        p.*,
        m.numero as mesa_numero,
        u.nombre as mesero_nombre,
        COUNT(pi.id) as total_items
      FROM pedidos p
      LEFT JOIN mesas m ON p.mesa_id = m.id
      LEFT JOIN usuarios u ON p.mesero_id = u.id
      LEFT JOIN pedido_items pi ON p.id = pi.pedido_id
    `;
    
    const conditions = [];
    const params = [];
    let paramCount = 1;

    if (estado) {
      conditions.push(`p.estado = $${paramCount}`);
      params.push(estado);
      paramCount++;
    }

    if (mesaId) {
      conditions.push(`p.mesa_id = $${paramCount}`);
      params.push(mesaId);
      paramCount++;
    }

    if (conditions.length > 0) {
      queryText += ' WHERE ' + conditions.join(' AND ');
    }

    queryText += ' GROUP BY p.id, m.numero, u.nombre ORDER BY p.created_at DESC';

    const result = await query(queryText, params);

    return new Response(JSON.stringify(result.rows), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (error) {
    console.error('Error obteniendo pedidos:', error);
    return new Response(JSON.stringify({ error: 'Error del servidor' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}

// Crear nuevo pedido
export async function POST({ request }) {
  try {
    const user = extractUser(request);
    if (!user) {
      return new Response(JSON.stringify({ error: 'No autorizado' }), {
        status: 401,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    const { mesa_id, items, observaciones } = await request.json();

    if (!mesa_id || !items || items.length === 0) {
      return new Response(JSON.stringify({ error: 'Mesa e items requeridos' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    // Usar transacción para crear pedido e items
    const result = await transaction(async (client) => {
      // Crear pedido
      const pedidoResult = await client.query(
        `INSERT INTO pedidos (mesa_id, mesero_id, observaciones, estado) 
         VALUES ($1, $2, $3, 'pendiente') 
         RETURNING *`,
        [mesa_id, user.id, observaciones || null]
      );

      const pedido = pedidoResult.rows[0];

      // Insertar items
      let total = 0;
      for (const item of items) {
        const producto = await client.query(
          'SELECT precio FROM productos WHERE id = $1',
          [item.producto_id]
        );

        if (producto.rows.length === 0) {
          throw new Error(`Producto ${item.producto_id} no encontrado`);
        }

        const precio = parseFloat(producto.rows[0].precio);
        const subtotal = precio * item.cantidad;
        total += subtotal;

        await client.query(
          `INSERT INTO pedido_items (pedido_id, producto_id, cantidad, precio_unitario, subtotal, observaciones)
           VALUES ($1, $2, $3, $4, $5, $6)`,
          [pedido.id, item.producto_id, item.cantidad, precio, subtotal, item.observaciones || null]
        );
      }

      // Actualizar total del pedido
      await client.query(
        'UPDATE pedidos SET total = $1 WHERE id = $2',
        [total, pedido.id]
      );

      // Actualizar estado de mesa
      await client.query(
        'UPDATE mesas SET estado = $1 WHERE id = $2',
        ['ocupada', mesa_id]
      );

      // Crear notificación para cocina
      const cocineros = await client.query(
        "SELECT id FROM usuarios WHERE rol = 'cocinero' AND activo = true"
      );

      for (const cocinero of cocineros.rows) {
        await client.query(
          `INSERT INTO notificaciones (tipo, destinatario_id, pedido_id, mensaje)
           VALUES ('pedido_nuevo', $1, $2, $3)`,
          [cocinero.id, pedido.id, `Nuevo pedido #${pedido.id.substring(0, 8)} - Mesa ${mesa_id}`]
        );
      }

      return { ...pedido, total };
    });

    return new Response(JSON.stringify(result), {
      status: 201,
      headers: { 'Content-Type': 'application/json' }
    });

  } catch (error) {
    console.error('Error creando pedido:', error);
    return new Response(JSON.stringify({ error: error.message || 'Error del servidor' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}
