-- ===================================
-- SCHEMA: Sistema de Restaurante (PRM)
-- PostgreSQL Database
-- ===================================

-- Extensiones necesarias
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Tabla de usuarios (meseros, administradores, cocineros)
CREATE TABLE IF NOT EXISTS usuarios (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    nombre VARCHAR(100) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    rol VARCHAR(20) NOT NULL CHECK (rol IN ('admin', 'mesero', 'cocinero', 'cajero')),
    activo BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabla de mesas
CREATE TABLE IF NOT EXISTS mesas (
    id SERIAL PRIMARY KEY,
    numero INTEGER UNIQUE NOT NULL,
    capacidad INTEGER NOT NULL,
    estado VARCHAR(20) DEFAULT 'disponible' CHECK (estado IN ('disponible', 'ocupada', 'reservada', 'mantenimiento')),
    ubicacion VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabla de categorías de productos
CREATE TABLE IF NOT EXISTS categorias (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    descripcion TEXT,
    activo BOOLEAN DEFAULT true
);

-- Tabla de productos/menú
CREATE TABLE IF NOT EXISTS productos (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(150) NOT NULL,
    descripcion TEXT,
    precio DECIMAL(10, 2) NOT NULL,
    categoria_id INTEGER REFERENCES categorias(id) ON DELETE SET NULL,
    imagen_url VARCHAR(255),
    disponible BOOLEAN DEFAULT true,
    stock INTEGER DEFAULT 0,
    tiempo_preparacion INTEGER DEFAULT 15, -- minutos
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabla de pedidos
CREATE TABLE IF NOT EXISTS pedidos (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    mesa_id INTEGER REFERENCES mesas(id) ON DELETE SET NULL,
    mesero_id UUID REFERENCES usuarios(id) ON DELETE SET NULL,
    estado VARCHAR(20) DEFAULT 'pendiente' CHECK (estado IN ('pendiente', 'en_preparacion', 'listo', 'entregado', 'cancelado')),
    total DECIMAL(10, 2) DEFAULT 0,
    observaciones TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabla de items del pedido
CREATE TABLE IF NOT EXISTS pedido_items (
    id SERIAL PRIMARY KEY,
    pedido_id UUID REFERENCES pedidos(id) ON DELETE CASCADE,
    producto_id INTEGER REFERENCES productos(id) ON DELETE SET NULL,
    cantidad INTEGER NOT NULL DEFAULT 1,
    precio_unitario DECIMAL(10, 2) NOT NULL,
    subtotal DECIMAL(10, 2) NOT NULL,
    observaciones TEXT,
    estado VARCHAR(20) DEFAULT 'pendiente' CHECK (estado IN ('pendiente', 'en_preparacion', 'listo', 'entregado')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabla de proveedores
CREATE TABLE IF NOT EXISTS proveedores (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(150) NOT NULL,
    contacto VARCHAR(100),
    telefono VARCHAR(20),
    email VARCHAR(150),
    direccion TEXT,
    activo BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabla de compras a proveedores
CREATE TABLE IF NOT EXISTS compras (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    proveedor_id INTEGER REFERENCES proveedores(id) ON DELETE SET NULL,
    usuario_id UUID REFERENCES usuarios(id) ON DELETE SET NULL,
    total DECIMAL(10, 2) NOT NULL,
    estado VARCHAR(20) DEFAULT 'pendiente' CHECK (estado IN ('pendiente', 'recibida', 'cancelada')),
    fecha_entrega DATE,
    observaciones TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabla de items de compra
CREATE TABLE IF NOT EXISTS compra_items (
    id SERIAL PRIMARY KEY,
    compra_id UUID REFERENCES compras(id) ON DELETE CASCADE,
    producto_id INTEGER REFERENCES productos(id) ON DELETE SET NULL,
    cantidad INTEGER NOT NULL,
    precio_unitario DECIMAL(10, 2) NOT NULL,
    subtotal DECIMAL(10, 2) NOT NULL
);

-- Tabla de facturas
CREATE TABLE IF NOT EXISTS facturas (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    pedido_id UUID REFERENCES pedidos(id) ON DELETE SET NULL,
    numero_factura VARCHAR(50) UNIQUE NOT NULL,
    subtotal DECIMAL(10, 2) NOT NULL,
    impuestos DECIMAL(10, 2) DEFAULT 0,
    descuento DECIMAL(10, 2) DEFAULT 0,
    total DECIMAL(10, 2) NOT NULL,
    estado VARCHAR(20) DEFAULT 'pendiente' CHECK (estado IN ('pendiente', 'pagada', 'cancelada')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabla de pagos
CREATE TABLE IF NOT EXISTS pagos (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    factura_id UUID REFERENCES facturas(id) ON DELETE CASCADE,
    metodo_pago VARCHAR(20) NOT NULL CHECK (metodo_pago IN ('efectivo', 'tarjeta_debito', 'tarjeta_credito', 'transferencia', 'otro')),
    monto DECIMAL(10, 2) NOT NULL,
    referencia VARCHAR(100),
    cajero_id UUID REFERENCES usuarios(id) ON DELETE SET NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabla de notificaciones
CREATE TABLE IF NOT EXISTS notificaciones (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tipo VARCHAR(30) NOT NULL CHECK (tipo IN ('pedido_listo', 'pedido_nuevo', 'mesa_disponible', 'alerta_cocina')),
    destinatario_id UUID REFERENCES usuarios(id) ON DELETE CASCADE,
    pedido_id UUID REFERENCES pedidos(id) ON DELETE SET NULL,
    mensaje TEXT NOT NULL,
    leida BOOLEAN DEFAULT false,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Índices para mejorar rendimiento
CREATE INDEX idx_pedidos_mesa ON pedidos(mesa_id);
CREATE INDEX idx_pedidos_mesero ON pedidos(mesero_id);
CREATE INDEX idx_pedidos_estado ON pedidos(estado);
CREATE INDEX idx_pedido_items_pedido ON pedido_items(pedido_id);
CREATE INDEX idx_facturas_pedido ON facturas(pedido_id);
CREATE INDEX idx_pagos_factura ON pagos(factura_id);
CREATE INDEX idx_notificaciones_destinatario ON notificaciones(destinatario_id);
CREATE INDEX idx_notificaciones_leida ON notificaciones(leida);

-- ===================================
-- DATOS DE PRUEBA (SEED)
-- ===================================

-- Insertar categorías
INSERT INTO categorias (nombre, descripcion) VALUES
    ('Entradas', 'Platillos de entrada'),
    ('Platos Fuertes', 'Platillos principales'),
    ('Bebidas', 'Bebidas frías y calientes'),
    ('Postres', 'Postres y dulces'),
    ('Ensaladas', 'Ensaladas frescas')
ON CONFLICT DO NOTHING;

-- Insertar mesas
INSERT INTO mesas (numero, capacidad, estado, ubicacion) VALUES
    (1, 4, 'disponible', 'Terraza'),
    (2, 2, 'disponible', 'Interior'),
    (3, 6, 'disponible', 'Interior'),
    (4, 4, 'disponible', 'Terraza'),
    (5, 8, 'disponible', 'Salón principal'),
    (6, 2, 'disponible', 'Barra'),
    (7, 4, 'disponible', 'Interior'),
    (8, 4, 'disponible', 'Terraza')
ON CONFLICT DO NOTHING;

-- Insertar usuarios (password: "admin123" hasheado con bcrypt)
-- NOTA: En producción, hashear con bcrypt desde el backend
INSERT INTO usuarios (nombre, email, password_hash, rol) VALUES
    ('Admin Principal', 'admin@restaurant.com', '$2b$10$kZXqZ8YxGz.9Z5rZ6rZ6rOZ6rZ6rZ6rZ6rZ6rZ6rZ6rZ6rZ6rZ6rZ', 'admin'),
    ('Juan Pérez', 'juan.mesero@restaurant.com', '$2b$10$kZXqZ8YxGz.9Z5rZ6rZ6rOZ6rZ6rZ6rZ6rZ6rZ6rZ6rZ6rZ6rZ6rZ', 'mesero'),
    ('María García', 'maria.mesero@restaurant.com', '$2b$10$kZXqZ8YxGz.9Z5rZ6rZ6rOZ6rZ6rZ6rZ6rZ6rZ6rZ6rZ6rZ6rZ6rZ', 'mesero'),
    ('Carlos Chef', 'carlos.cocina@restaurant.com', '$2b$10$kZXqZ8YxGz.9Z5rZ6rZ6rOZ6rZ6rZ6rZ6rZ6rZ6rZ6rZ6rZ6rZ6rZ', 'cocinero'),
    ('Ana Cajera', 'ana.caja@restaurant.com', '$2b$10$kZXqZ8YxGz.9Z5rZ6rZ6rOZ6rZ6rZ6rZ6rZ6rZ6rZ6rZ6rZ6rZ6rZ', 'cajero')
ON CONFLICT DO NOTHING;

-- Insertar productos
INSERT INTO productos (nombre, descripcion, precio, categoria_id, disponible, stock) VALUES
    ('Ensalada César', 'Lechuga romana, aderezo césar, crutones', 8.50, 5, true, 50),
    ('Nachos con Queso', 'Nachos crujientes con queso fundido', 6.00, 1, true, 40),
    ('Hamburguesa Clásica', 'Carne de res, lechuga, tomate, queso', 12.00, 2, true, 30),
    ('Pasta Alfredo', 'Pasta en salsa cremosa de queso', 14.00, 2, true, 25),
    ('Pizza Margarita', 'Salsa de tomate, mozzarella, albahaca', 15.00, 2, true, 20),
    ('Coca Cola', 'Refresco 355ml', 2.50, 3, true, 100),
    ('Jugo Natural de Naranja', 'Jugo recién exprimido', 4.00, 3, true, 50),
    ('Café Americano', 'Café negro', 3.00, 3, true, 80),
    ('Cheesecake', 'Pastel de queso con frutos rojos', 6.50, 4, true, 15),
    ('Helado de Vainilla', 'Helado cremoso de vainilla', 4.50, 4, true, 30)
ON CONFLICT DO NOTHING;

-- Insertar proveedores
INSERT INTO proveedores (nombre, contacto, telefono, email, direccion) VALUES
    ('Distribuidora de Carnes La Vaca', 'Roberto López', '555-1234', 'ventas@lavaca.com', 'Av. Principal 123'),
    ('Frutas y Verduras Frescas S.A.', 'Laura Martínez', '555-5678', 'pedidos@frescas.com', 'Calle del Mercado 45'),
    ('Bebidas y Refrescos del Norte', 'Pedro Sánchez', '555-9012', 'info@bebidas.com', 'Zona Industrial 78')
ON CONFLICT DO NOTHING;
