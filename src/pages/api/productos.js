import { query } from '@/lib/db.js';

export async function GET({ url }) {
  try {
    const categoria = url.searchParams.get('categoria');
    
    let queryText = `
      SELECT p.*, c.nombre as categoria_nombre 
      FROM productos p
      LEFT JOIN categorias c ON p.categoria_id = c.id
      WHERE p.disponible = true
    `;
    const params = [];

    if (categoria) {
      queryText += ' AND p.categoria_id = $1';
      params.push(categoria);
    }

    queryText += ' ORDER BY p.nombre';

    const result = await query(queryText, params);

    return new Response(JSON.stringify(result.rows), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (error) {
    console.error('Error obteniendo productos:', error);
    return new Response(JSON.stringify({ error: 'Error del servidor' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}
