import { query } from '@/lib/db.js';
import { extractUser } from '@/lib/auth.js';

// Eliminar una notificación específica
export async function DELETE({ params, request }) {
  try {
    const user = extractUser(request);
    if (!user) {
      return new Response(JSON.stringify({ error: 'No autorizado' }), {
        status: 401,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    const { id } = params;

    const result = await query(
      'DELETE FROM notificaciones WHERE id = $1 AND destinatario_id = $2 RETURNING *',
      [id, user.id]
    );

    if (result.rows.length === 0) {
      return new Response(JSON.stringify({ error: 'Notificación no encontrada' }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    return new Response(JSON.stringify({ 
      success: true,
      mensaje: 'Notificación eliminada correctamente'
    }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });

  } catch (error) {
    console.error('Error eliminando notificación:', error);
    return new Response(JSON.stringify({ error: 'Error del servidor' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}
