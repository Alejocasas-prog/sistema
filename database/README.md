# Configuración de Base de Datos - Sistema de Restaurante

## Requisitos previos
- PostgreSQL instalado (versión 12 o superior)
- Acceso a PostgreSQL desde terminal

## Instalación y configuración

### 1. Crear la base de datos

```bash
# Conectar a PostgreSQL como superusuario
sudo -u postgres psql

# Dentro de psql, ejecutar:
CREATE DATABASE restaurant_db;
CREATE USER restaurant_user WITH PASSWORD 'tu_password_segura';
GRANT ALL PRIVILEGES ON DATABASE restaurant_db TO restaurant_user;
\q
```

### 2. Ejecutar el schema

```bash
# Desde el directorio del proyecto
psql -U restaurant_user -d restaurant_db -f database/schema.sql
```

O si usas el usuario postgres:

```bash
sudo -u postgres psql -d restaurant_db -f database/schema.sql
```

### 3. Verificar que las tablas se crearon correctamente

```bash
psql -U restaurant_user -d restaurant_db -c "\dt"
```

Deberías ver las siguientes tablas:
- usuarios
- mesas
- categorias
- productos
- pedidos
- pedido_items
- proveedores
- compras
- compra_items
- facturas
- pagos
- notificaciones

## Configuración de variables de entorno

Crea un archivo `.env` en la raíz del proyecto con:

```env
DATABASE_URL=postgresql://restaurant_user:tu_password_segura@localhost:5432/restaurant_db
JWT_SECRET=tu_clave_secreta_muy_larga_y_segura
PORT=4321
```

## Usuarios de prueba

El schema incluye usuarios de prueba con contraseña: `admin123`

- **Admin**: admin@restaurant.com
- **Mesero 1**: juan.mesero@restaurant.com
- **Mesero 2**: maria.mesero@restaurant.com
- **Cocinero**: carlos.cocina@restaurant.com
- **Cajero**: ana.caja@restaurant.com

⚠️ **IMPORTANTE**: En producción, cambiar todas las contraseñas.

## Estructura de la base de datos

### Módulo Cliente/Mesero
- `mesas`: Gestión de mesas y estados
- `productos`: Menú del restaurante
- `pedidos` y `pedido_items`: Carrito y pedidos

### Módulo Administrador
- `facturas` y `pagos`: Facturación y métodos de pago
- `proveedores` y `compras`: Gestión de proveedores
- `notificaciones`: Sistema de alertas
- Análisis de ventas (queries sobre pedidos/facturas)

### Módulo Cocina
- `pedido_items`: Items por preparar
- `notificaciones`: Alertas de pedidos listos
