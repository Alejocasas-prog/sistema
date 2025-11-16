import { query, transaction } from '@/lib/db.js';
import { extractUser } from '@/lib/auth.js';

// Obtener facturas
export async function GET({ url }) {
  try {
    const estado = url.searchParams.get('estado');
    const desde = url.searchParams.get('desde');
    const hasta = url.searchParams.get('hasta');

    let queryText = `
      SELECT 
        f.*,
        p.mesa_id,
        m.numero as mesa_numero,
        COUNT(pg.id) as total_pagos
      FROM facturas f
      LEFT JOIN pedidos p ON f.pedido_id = p.id
      LEFT JOIN mesas m ON p.mesa_id = m.id
      LEFT JOIN pagos pg ON f.id = pg.factura_id
    `;

    const conditions = [];
    const params = [];
    let paramCount = 1;

    if (estado) {
      conditions.push(`f.estado = $${paramCount}`);
      params.push(estado);
      paramCount++;
    }

    if (desde) {
      conditions.push(`f.created_at >= $${paramCount}`);
      params.push(desde);
      paramCount++;
    }

    if (hasta) {
      conditions.push(`f.created_at <= $${paramCount}`);
      params.push(hasta);
      paramCount++;
    }

    if (conditions.length > 0) {
      queryText += ' WHERE ' + conditions.join(' AND ');
    }

    queryText += ' GROUP BY f.id, p.mesa_id, m.numero ORDER BY f.created_at DESC';

    const result = await query(queryText, params);

    return new Response(JSON.stringify(result.rows), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (error) {
    console.error('Error obteniendo facturas:', error);
    return new Response(JSON.stringify({ error: 'Error del servidor' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}

// Crear factura
export async function POST({ request }) {
  try {
    const user = extractUser(request);
    if (!user) {
      return new Response(JSON.stringify({ error: 'No autorizado' }), {
        status: 401,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    const { pedido_id, descuento = 0, impuestos = 0 } = await request.json();

    if (!pedido_id) {
      return new Response(JSON.stringify({ error: 'Pedido requerido' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    const result = await transaction(async (client) => {
      // Obtener total del pedido
      const pedido = await client.query(
        'SELECT total FROM pedidos WHERE id = $1',
        [pedido_id]
      );

      if (pedido.rows.length === 0) {
        throw new Error('Pedido no encontrado');
      }

      const subtotal = parseFloat(pedido.rows[0].total);
      const total = subtotal + parseFloat(impuestos) - parseFloat(descuento);

      // Generar número de factura
      const fecha = new Date();
      const numeroFactura = `F-${fecha.getFullYear()}${(fecha.getMonth() + 1).toString().padStart(2, '0')}${fecha.getDate().toString().padStart(2, '0')}-${Date.now().toString().slice(-6)}`;

      // Crear factura
      const facturaResult = await client.query(
        `INSERT INTO facturas (pedido_id, numero_factura, subtotal, impuestos, descuento, total, estado)
         VALUES ($1, $2, $3, $4, $5, $6, 'pendiente')
         RETURNING *`,
        [pedido_id, numeroFactura, subtotal, impuestos, descuento, total]
      );

      return facturaResult.rows[0];
    });

    return new Response(JSON.stringify(result), {
      status: 201,
      headers: { 'Content-Type': 'application/json' }
    });

  } catch (error) {
    console.error('Error creando factura:', error);
    return new Response(JSON.stringify({ error: error.message || 'Error del servidor' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}
