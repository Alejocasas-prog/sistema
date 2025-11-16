import { query } from '@/lib/db.js';

export async function GET({ params }) {
  try {
    const { id } = params;

    if (!id) {
      return new Response(JSON.stringify({ error: 'ID de factura requerido' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    // Obtener factura con información del pedido y mesa
    const facturaResult = await query(
      `SELECT 
        f.*,
        p.mesa_id,
        m.numero as mesa_numero,
        m.ubicacion as mesa_ubicacion
      FROM facturas f
      LEFT JOIN pedidos p ON f.pedido_id = p.id
      LEFT JOIN mesas m ON p.mesa_id = m.id
      WHERE f.id = $1`,
      [id]
    );

    if (facturaResult.rows.length === 0) {
      return new Response(JSON.stringify({ error: 'Factura no encontrada' }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    const factura = facturaResult.rows[0];

    // Obtener items del pedido
    const itemsResult = await query(
      `SELECT 
        pi.*,
        pr.nombre as producto_nombre
      FROM pedido_items pi
      JOIN productos pr ON pi.producto_id = pr.id
      WHERE pi.pedido_id = $1`,
      [factura.pedido_id]
    );

    // Obtener pagos de la factura
    const pagosResult = await query(
      `SELECT * FROM pagos WHERE factura_id = $1 ORDER BY created_at DESC`,
      [id]
    );

    // Combinar toda la información
    const response = {
      ...factura,
      items: itemsResult.rows,
      pagos: pagosResult.rows
    };

    return new Response(JSON.stringify(response), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });

  } catch (error) {
    console.error('Error obteniendo detalles de factura:', error);
    return new Response(JSON.stringify({ error: 'Error del servidor' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}
