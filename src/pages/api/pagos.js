import { query, transaction } from '@/lib/db.js';
import { extractUser } from '@/lib/auth.js';

// Obtener pagos
export async function GET({ url }) {
  try {
    const facturaId = url.searchParams.get('factura_id');

    let queryText = `
      SELECT 
        p.*,
        f.numero_factura,
        u.nombre as cajero_nombre
      FROM pagos p
      LEFT JOIN facturas f ON p.factura_id = f.id
      LEFT JOIN usuarios u ON p.cajero_id = u.id
    `;

    if (facturaId) {
      queryText += ' WHERE p.factura_id = $1';
    }

    queryText += ' ORDER BY p.created_at DESC';

    const params = facturaId ? [facturaId] : [];
    const result = await query(queryText, params);

    return new Response(JSON.stringify(result.rows), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (error) {
    console.error('Error obteniendo pagos:', error);
    return new Response(JSON.stringify({ error: 'Error del servidor' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}

// Registrar pago
export async function POST({ request }) {
  try {
    const user = extractUser(request);
    if (!user) {
      return new Response(JSON.stringify({ error: 'No autorizado' }), {
        status: 401,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    const { factura_id, metodo_pago, monto, referencia } = await request.json();

    if (!factura_id || !metodo_pago || !monto) {
      return new Response(JSON.stringify({ error: 'Factura, método de pago y monto requeridos' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    const result = await transaction(async (client) => {
      // Registrar pago
      const pagoResult = await client.query(
        `INSERT INTO pagos (factura_id, metodo_pago, monto, referencia, cajero_id)
         VALUES ($1, $2, $3, $4, $5)
         RETURNING *`,
        [factura_id, metodo_pago, monto, referencia || null, user.id]
      );

      // Verificar si el total pagado cubre la factura
      const totalPagado = await client.query(
        'SELECT SUM(monto) as total FROM pagos WHERE factura_id = $1',
        [factura_id]
      );

      const factura = await client.query(
        'SELECT total FROM facturas WHERE id = $1',
        [factura_id]
      );

      if (factura.rows.length === 0) {
        throw new Error('Factura no encontrada');
      }

      const totalFactura = parseFloat(factura.rows[0].total);
      const pagado = parseFloat(totalPagado.rows[0].total || 0);

      // Si ya está pagada completamente, actualizar estado
      if (pagado >= totalFactura) {
        await client.query(
          "UPDATE facturas SET estado = 'pagada' WHERE id = $1",
          [factura_id]
        );
      }

      return pagoResult.rows[0];
    });

    return new Response(JSON.stringify(result), {
      status: 201,
      headers: { 'Content-Type': 'application/json' }
    });

  } catch (error) {
    console.error('Error registrando pago:', error);
    return new Response(JSON.stringify({ error: error.message || 'Error del servidor' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}
