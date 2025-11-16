import { query } from '@/lib/db.js';
import { extractUser } from '@/lib/auth.js';

// Obtener notificaciones del usuario
export async function GET({ request }) {
  try {
    const user = extractUser(request);
    if (!user) {
      return new Response(JSON.stringify({ error: 'No autorizado' }), {
        status: 401,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    const result = await query(
      `SELECT * FROM notificaciones 
       WHERE destinatario_id = $1 
       ORDER BY created_at DESC 
       LIMIT 50`,
      [user.id]
    );

    return new Response(JSON.stringify(result.rows), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (error) {
    console.error('Error obteniendo notificaciones:', error);
    return new Response(JSON.stringify({ error: 'Error del servidor' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}

// Marcar notificación como leída
export async function PUT({ request }) {
  try {
    const user = extractUser(request);
    if (!user) {
      return new Response(JSON.stringify({ error: 'No autorizado' }), {
        status: 401,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    const { id } = await request.json();

    const result = await query(
      'UPDATE notificaciones SET leida = true WHERE id = $1 AND destinatario_id = $2 RETURNING *',
      [id, user.id]
    );

    if (result.rows.length === 0) {
      return new Response(JSON.stringify({ error: 'Notificación no encontrada' }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    return new Response(JSON.stringify(result.rows[0]), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });

  } catch (error) {
    console.error('Error marcando notificación:', error);
    return new Response(JSON.stringify({ error: 'Error del servidor' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}
