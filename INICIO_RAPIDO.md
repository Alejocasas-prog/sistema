# ⚡ INICIO RÁPIDO - 3 Pasos

## 1️⃣ Configurar Base de Datos

```bash
bash setup.sh
```

Este script automático:
- ✅ Crea la base de datos `restaurant_db`
- ✅ Crea el usuario `restaurant_user`
- ✅ Ejecuta el schema (tablas + datos de prueba)
- ✅ Verifica la instalación

## 2️⃣ Iniciar el Sistema

```bash
npm run dev
```

## 3️⃣ Acceder

Abre tu navegador en: **http://localhost:4321**

---

## 👥 Usuarios de Prueba

**Contraseña para todos**: `admin123`

### Mesero
- Email: `juan.mesero@restaurant.com`
- Puede: Gestionar mesas, crear pedidos, ver notificaciones

### Cocinero
- Email: `carlos.cocina@restaurant.com`
- Puede: Ver órdenes, cambiar estados, marcar como listo

### Administrador
- Email: `admin@restaurant.com`
- Puede: Ver análisis, gestionar proveedores, facturación

### Cajero
- Email: `ana.caja@restaurant.com`
- Puede: Ver facturas, registrar pagos

---

## 🧪 Prueba el Sistema

### Flujo Completo:

1. **Login como Mesero** → `juan.mesero@restaurant.com`
2. Selecciona **Mesa 1**
3. Agrega productos: **Hamburguesa Clásica** (2x), **Coca Cola** (2x)
4. Observación: "Sin cebolla"
5. Clic en **"Enviar Pedido"**
   
6. **Login como Cocinero** → `carlos.cocina@restaurant.com`
7. Verás la orden de Mesa 1
8. Clic en **"Iniciar"** → Clic en **"Listo"**

9. **Volver al Mesero** → Verás notificación de pedido listo 🔔

10. **Login como Admin** → `admin@restaurant.com`
11. Ve el **Dashboard** con las ventas y análisis

---

## 🔧 Comandos Útiles

```bash
# Ver tablas de la base de datos
psql -U restaurant_user -d restaurant_db -c "\dt"

# Ver usuarios de prueba
psql -U restaurant_user -d restaurant_db -c "SELECT nombre, email, rol FROM usuarios;"

# Ver productos del menú
psql -U restaurant_user -d restaurant_db -c "SELECT nombre, precio FROM productos;"

# Reiniciar base de datos (borra todo)
bash setup.sh

# Detener el servidor
Ctrl + C
```

---

## 📱 Módulos Disponibles

| URL | Descripción |
|-----|-------------|
| `/login` | Autenticación |
| `/mesero` | Gestión de mesas y pedidos |
| `/cocina` | Órdenes de cocina |
| `/admin` | Panel de administración |

---

## 🆘 Problemas Comunes

### "No se puede conectar a PostgreSQL"
```bash
# Iniciar PostgreSQL
sudo systemctl start postgresql
sudo systemctl status postgresql
```

### "Error: relation does not exist"
```bash
# Re-ejecutar el schema
sudo -u postgres psql -d restaurant_db -f database/schema.sql
```

### "Token inválido"
- Abre DevTools (F12) → Application → Clear Storage
- Vuelve a hacer login

---

## 📚 Documentación Completa

- `README.md` - Guía completa del sistema
- `RESUMEN_SISTEMA.md` - Resumen detallado de todo lo creado
- `database/README.md` - Documentación de base de datos

---

¡Listo! Ya puedes usar el sistema completo 🎉
