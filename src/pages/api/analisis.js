import { query } from '@/lib/db.js';

export async function GET({ url }) {
  try {
    const desde = url.searchParams.get('desde');
    const hasta = url.searchParams.get('hasta');
    const tipo = url.searchParams.get('tipo') || 'general';

    let params = [];
    let dateFilter = '';

    if (desde && hasta) {
      // Agregar la hora completa para incluir todo el día
      dateFilter = 'WHERE f.created_at >= $1::date AND f.created_at < ($2::date + interval \'1 day\')';
      params = [desde, hasta];
    }

    let result;

    switch (tipo) {
      case 'ventas_totales':
        result = await query(
          `SELECT 
            COUNT(DISTINCT f.id) as total_facturas,
            SUM(f.total) as ventas_totales,
            AVG(f.total) as ticket_promedio,
            SUM(f.descuento) as descuentos_totales
          FROM facturas f
          ${dateFilter}`,
          params
        );
        break;

      case 'ventas_por_dia':
        result = await query(
          `SELECT 
            DATE(f.created_at) as fecha,
            COUNT(DISTINCT f.id) as total_facturas,
            SUM(f.total) as ventas
          FROM facturas f
          ${dateFilter}
          GROUP BY DATE(f.created_at)
          ORDER BY fecha DESC`,
          params
        );
        break;

      case 'productos_mas_vendidos':
        result = await query(
          `SELECT 
            pr.id,
            pr.nombre,
            pr.precio,
            SUM(pi.cantidad) as cantidad_vendida,
            SUM(pi.subtotal) as total_ventas
          FROM pedido_items pi
          JOIN productos pr ON pi.producto_id = pr.id
          JOIN pedidos p ON pi.pedido_id = p.id
          ${dateFilter.replace('f.', 'p.')}
          GROUP BY pr.id, pr.nombre, pr.precio
          ORDER BY cantidad_vendida DESC
          LIMIT 10`,
          params
        );
        break;

      case 'metodos_pago':
        result = await query(
          `SELECT 
            pg.metodo_pago,
            COUNT(*) as transacciones,
            SUM(pg.monto) as total
          FROM pagos pg
          JOIN facturas f ON pg.factura_id = f.id
          ${dateFilter}
          GROUP BY pg.metodo_pago
          ORDER BY total DESC`,
          params
        );
        break;

      case 'mesas_mas_usadas':
        result = await query(
          `SELECT 
            m.numero,
            m.ubicacion,
            COUNT(DISTINCT p.id) as total_pedidos,
            SUM(p.total) as ventas_totales
          FROM pedidos p
          JOIN mesas m ON p.mesa_id = m.id
          ${dateFilter.replace('f.', 'p.')}
          GROUP BY m.id, m.numero, m.ubicacion
          ORDER BY total_pedidos DESC`,
          params
        );
        break;

      default:
        // General: dashboard con todos los KPIs
        const ventas = await query(
          `SELECT 
            COUNT(DISTINCT f.id) as total_facturas,
            SUM(f.total) as ventas_totales,
            AVG(f.total) as ticket_promedio
          FROM facturas f
          WHERE f.estado = 'pagada' ${desde && hasta ? 'AND f.created_at BETWEEN $1 AND $2' : ''}`,
          params
        );

        const pedidos = await query(
          `SELECT COUNT(*) as total_pedidos FROM pedidos WHERE estado != 'cancelado' ${desde && hasta ? 'AND created_at BETWEEN $1 AND $2' : ''}`,
          params
        );

        const topProductos = await query(
          `SELECT 
            pr.nombre,
            SUM(pi.cantidad) as cantidad
          FROM pedido_items pi
          JOIN productos pr ON pi.producto_id = pr.id
          JOIN pedidos p ON pi.pedido_id = p.id
          ${desde && hasta ? 'WHERE p.created_at BETWEEN $1 AND $2' : ''}
          GROUP BY pr.id, pr.nombre
          ORDER BY cantidad DESC
          LIMIT 5`,
          params
        );

        result = {
          rows: [{
            ventas: ventas.rows[0],
            pedidos: pedidos.rows[0],
            top_productos: topProductos.rows
          }]
        };
    }

    return new Response(JSON.stringify(result.rows), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });

  } catch (error) {
    console.error('Error obteniendo análisis:', error);
    return new Response(JSON.stringify({ error: 'Error del servidor' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}
