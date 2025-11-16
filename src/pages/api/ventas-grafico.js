import { query } from '@/lib/db';
import { verifyToken } from '@/lib/auth';

export async function GET({ request }) {
  try {
    const token = request.headers.get('authorization')?.replace('Bearer ', '');
    
    if (!token) {
      return new Response(JSON.stringify({ error: 'No autorizado' }), {
        status: 401,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    const user = verifyToken(token);
    if (!user) {
      return new Response(JSON.stringify({ error: 'Token inválido' }), {
        status: 401,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    // Obtener ventas de los últimos 7 días
    const ventasResult = await query(`
      SELECT 
        DATE(f.created_at) as fecha,
        COUNT(f.id) as num_facturas,
        COALESCE(SUM(f.total), 0) as total_ventas
      FROM facturas f
      WHERE f.estado = 'pagada' 
        AND f.created_at >= CURRENT_DATE - INTERVAL '7 days'
      GROUP BY DATE(f.created_at)
      ORDER BY fecha ASC
    `);

    return new Response(JSON.stringify(ventasResult.rows), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });

  } catch (error) {
    console.error('Error en ventas-grafico:', error);
    return new Response(JSON.stringify({ error: 'Error del servidor' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}
