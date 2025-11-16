import { query } from '@/lib/db.js';
import { extractUser } from '@/lib/auth.js';

// Limpiar todas las notificaciones leídas del usuario
export async function POST({ request }) {
  try {
    const user = extractUser(request);
    if (!user) {
      return new Response(JSON.stringify({ error: 'No autorizado' }), {
        status: 401,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    // Eliminar todas las notificaciones leídas del usuario
    const result = await query(
      'DELETE FROM notificaciones WHERE destinatario_id = $1 AND leida = true RETURNING id',
      [user.id]
    );

    return new Response(JSON.stringify({ 
      success: true,
      eliminadas: result.rows.length,
      mensaje: `${result.rows.length} notificaciones eliminadas`
    }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });

  } catch (error) {
    console.error('Error limpiando notificaciones:', error);
    return new Response(JSON.stringify({ error: 'Error del servidor' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}
