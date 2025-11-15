# 🍽️ Sistema PRM - Gestión de Restaurante

Sistema completo de gestión para restaurantes con módulos para meseros, cocina, administración y facturación. Desarrollado con **Astro**, **PostgreSQL**, **Tailwind CSS** y **TypeScript**.

## 🚀 Características Principales

### 📱 Módulo Mesero/Cliente
- ✅ Gestión visual de mesas (disponibles/ocupadas)
- 🛒 Carrito de pedidos en tiempo real
- 📖 Menú digital con categorías
- 📝 Observaciones por pedido e item
- 🔔 Notificaciones de pedidos listos

### 👨‍🍳 Módulo Cocina
- 📋 Vista de órdenes pendientes
- ⏱️ Tiempo transcurrido por orden
- �� Estados: Pendiente → En Preparación → Listo
- 🔄 Actualización automática cada 5 segundos
- ✅ Notificaciones automáticas a meseros

### 👑 Módulo Administrador
- 📊 Dashboard con KPIs en tiempo real
- 💰 Análisis de ventas por período
- 📈 Productos más vendidos
- 💳 Desglose por métodos de pago
- 📦 Gestión de proveedores
- 🧾 Sistema de facturación

## 🔧 Instalación

### 1. Configurar PostgreSQL

```bash
sudo -u postgres psql
```

Dentro de PostgreSQL:

```sql
CREATE DATABASE restaurant_db;
CREATE USER restaurant_user WITH PASSWORD 'admin123';
GRANT ALL PRIVILEGES ON DATABASE restaurant_db TO restaurant_user;
\q
```

### 2. Ejecutar el schema:

```bash
sudo -u postgres psql -d restaurant_db -f database/schema.sql
```

### 3. Verificar:

```bash
psql -U restaurant_user -d restaurant_db -c "\dt"
```

## 🚀 Ejecutar

```bash
npm run dev
```

El sistema estará en: **http://localhost:4321**

## 👥 Usuarios de Prueba

Contraseña: **admin123**

| Rol | Email |
|-----|-------|
| Admin | admin@restaurant.com |
| Mesero | juan.mesero@restaurant.com |
| Cocinero | carlos.cocina@restaurant.com |
| Cajero | ana.caja@restaurant.com |

---

**Desarrollado con ❤️**
# sistema
