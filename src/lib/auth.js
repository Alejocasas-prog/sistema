import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'fallback_secret_key';
const SALT_ROUNDS = 10;

// Hashear contraseña
export async function hashPassword(password) {
  return await bcrypt.hash(password, SALT_ROUNDS);
}

// Verificar contraseña
export async function verifyPassword(password, hash) {
  return await bcrypt.compare(password, hash);
}

// Generar JWT
export function generateToken(payload, expiresIn = '24h') {
  return jwt.sign(payload, JWT_SECRET, { expiresIn });
}

// Verificar JWT
export function verifyToken(token) {
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch (error) {
    return null;
  }
}

// Middleware para verificar autenticación
export function authMiddleware(requiredRole = null) {
  return (handler) => {
    return async (context) => {
      const authHeader = context.request.headers.get('Authorization');
      
      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return new Response(JSON.stringify({ error: 'No autorizado' }), {
          status: 401,
          headers: { 'Content-Type': 'application/json' }
        });
      }

      const token = authHeader.substring(7);
      const decoded = verifyToken(token);

      if (!decoded) {
        return new Response(JSON.stringify({ error: 'Token inválido' }), {
          status: 401,
          headers: { 'Content-Type': 'application/json' }
        });
      }

      // Verificar rol si es requerido
      if (requiredRole && decoded.rol !== requiredRole && decoded.rol !== 'admin') {
        return new Response(JSON.stringify({ error: 'Acceso denegado' }), {
          status: 403,
          headers: { 'Content-Type': 'application/json' }
        });
      }

      // Agregar usuario al contexto
      context.locals.user = decoded;
      
      return handler(context);
    };
  };
}

// Extraer usuario del token
export function extractUser(request) {
  const authHeader = request.headers.get('Authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }
  
  const token = authHeader.substring(7);
  return verifyToken(token);
}
