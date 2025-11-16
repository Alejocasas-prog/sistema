import { query, transaction } from '@/lib/db.js';
import { extractUser } from '@/lib/auth.js';

export async function POST({ request }) {
  try {
    const user = await extractUser(request);
    if (!user) {
      return new Response(JSON.stringify({ error: 'No autorizado' }), {
        status: 401,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    const { pedido_id, metodo_pago } = await request.json();

    if (!pedido_id || !metodo_pago) {
      return new Response(JSON.stringify({ error: 'Pedido ID y método de pago requeridos' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    const result = await transaction(async (client) => {
      // Obtener información del pedido
      const pedidoResult = await client.query(
        'SELECT * FROM pedidos WHERE id = $1',
        [pedido_id]
      );

      if (pedidoResult.rows.length === 0) {
        throw new Error('Pedido no encontrado');
      }

      const pedido = pedidoResult.rows[0];

      // Obtener items del pedido
      const itemsResult = await client.query(
        'SELECT * FROM pedido_items WHERE pedido_id = $1',
        [pedido_id]
      );

      // Calcular totales
      const subtotal = itemsResult.rows.reduce((sum, item) => sum + parseFloat(item.subtotal), 0);
      const impuestos = subtotal * 0.16; // 16% IVA
      const total = subtotal + impuestos;

      // Generar número de factura
      const facturaCountResult = await client.query('SELECT COUNT(*) as count FROM facturas');
      const facturaNum = parseInt(facturaCountResult.rows[0].count) + 1;
      const numeroFactura = `FAC-${String(facturaNum).padStart(6, '0')}`;

      // Crear factura
      const facturaResult = await client.query(
        `INSERT INTO facturas (pedido_id, numero_factura, subtotal, impuestos, descuento, total, estado)
         VALUES ($1, $2, $3, $4, $5, $6, 'pagada')
         RETURNING id`,
        [pedido_id, numeroFactura, subtotal, impuestos, 0, total]
      );

      const factura_id = facturaResult.rows[0].id;

      // Registrar pago
      await client.query(
        `INSERT INTO pagos (factura_id, metodo_pago, monto, referencia, cajero_id)
         VALUES ($1, $2, $3, $4, $5)`,
        [factura_id, metodo_pago, total, `PAG-${Date.now()}`, user.id]
      );

      // Actualizar estado del pedido
      await client.query(
        `UPDATE pedidos SET estado = 'entregado' WHERE id = $1`,
        [pedido_id]
      );

      // Actualizar estado de todos los items
      await client.query(
        `UPDATE pedido_items SET estado = 'entregado' WHERE pedido_id = $1`,
        [pedido_id]
      );

      // Liberar la mesa
      await client.query(
        `UPDATE mesas SET estado = 'disponible' WHERE id = $1`,
        [pedido.mesa_id]
      );

      return {
        factura_id,
        numero_factura: numeroFactura,
        total
      };
    });

    return new Response(JSON.stringify({
      success: true,
      ...result
    }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });

  } catch (error) {
    console.error('Error finalizando pedido:', error);
    return new Response(JSON.stringify({ 
      error: error instanceof Error ? error.message : 'Error del servidor' 
    }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}
