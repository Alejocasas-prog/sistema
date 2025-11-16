-- Crear facturas y pagos de prueba para el sistema

-- Primero, asegurémonos de que hay pedidos con estado 'entregado'
-- Obtener el ID de un pedido existente
DO $$
DECLARE
  v_pedido_id UUID;
  v_factura_id UUID;
  v_admin_id UUID;
BEGIN
  -- Obtener un pedido existente
  SELECT id INTO v_pedido_id FROM pedidos LIMIT 1;
  
  -- Obtener el ID del admin para registrar el cajero
  SELECT id INTO v_admin_id FROM usuarios WHERE rol = 'cajero' OR rol = 'admin' LIMIT 1;
  
  IF v_pedido_id IS NOT NULL THEN
    -- Actualizar el pedido a 'entregado' si existe
    UPDATE pedidos SET estado = 'entregado' WHERE id = v_pedido_id;
    
    -- Crear factura para este pedido
    v_factura_id := uuid_generate_v4();
    INSERT INTO facturas (id, pedido_id, numero_factura, subtotal, impuestos, descuento, total, estado)
    SELECT 
      v_factura_id,
      v_pedido_id,
      'FAC-' || LPAD((COALESCE((SELECT COUNT(*) FROM facturas), 0) + 1)::text, 6, '0'),
      (SELECT COALESCE(SUM(subtotal), 0) FROM pedido_items WHERE pedido_id = v_pedido_id),
      (SELECT COALESCE(SUM(subtotal), 0) FROM pedido_items WHERE pedido_id = v_pedido_id) * 0.16,
      0,
      (SELECT COALESCE(SUM(subtotal), 0) FROM pedido_items WHERE pedido_id = v_pedido_id) * 1.16,
      'pagada';
    
    -- Crear pago para esta factura
    INSERT INTO pagos (factura_id, metodo_pago, monto, referencia, cajero_id)
    VALUES (
      v_factura_id,
      'efectivo',
      (SELECT total FROM facturas WHERE id = v_factura_id),
      'PAGO-001',
      v_admin_id
    );
    
    RAISE NOTICE 'Factura creada exitosamente';
  END IF;
  
  -- Crear facturas adicionales de prueba
  FOR i IN 1..5 LOOP
    -- Crear un pedido de prueba
    v_pedido_id := uuid_generate_v4();
    INSERT INTO pedidos (id, mesa_id, mesero_id, estado, total, created_at)
    SELECT 
      v_pedido_id,
      (SELECT id FROM mesas ORDER BY RANDOM() LIMIT 1),
      (SELECT id FROM usuarios WHERE rol = 'mesero' LIMIT 1),
      'entregado',
      (50 + (RANDOM() * 150))::numeric(10,2),
      NOW() - (RANDOM() * INTERVAL '30 days');
    
    -- Agregar items al pedido
    INSERT INTO pedido_items (pedido_id, producto_id, cantidad, precio_unitario, subtotal, estado)
    SELECT 
      v_pedido_id,
      id,
      (1 + RANDOM() * 3)::integer,
      precio,
      precio * (1 + RANDOM() * 3)::integer,
      'entregado'
    FROM productos 
    ORDER BY RANDOM() 
    LIMIT (1 + RANDOM() * 3)::integer;
    
    -- Actualizar el total del pedido
    UPDATE pedidos 
    SET total = (SELECT SUM(subtotal) FROM pedido_items WHERE pedido_id = v_pedido_id)
    WHERE id = v_pedido_id;
    
    -- Crear factura
    v_factura_id := uuid_generate_v4();
    INSERT INTO facturas (id, pedido_id, numero_factura, subtotal, impuestos, descuento, total, estado, created_at)
    SELECT 
      v_factura_id,
      v_pedido_id,
      'FAC-' || LPAD((COALESCE((SELECT COUNT(*) FROM facturas), 0) + 1)::text, 6, '0'),
      (SELECT COALESCE(SUM(subtotal), 0) FROM pedido_items WHERE pedido_id = v_pedido_id),
      (SELECT COALESCE(SUM(subtotal), 0) FROM pedido_items WHERE pedido_id = v_pedido_id) * 0.16,
      0,
      (SELECT COALESCE(SUM(subtotal), 0) FROM pedido_items WHERE pedido_id = v_pedido_id) * 1.16,
      CASE WHEN RANDOM() > 0.3 THEN 'pagada' ELSE 'pendiente' END,
      NOW() - (RANDOM() * INTERVAL '30 days');
    
    -- Crear pago si la factura está pagada
    IF (SELECT estado FROM facturas WHERE id = v_factura_id) = 'pagada' THEN
      INSERT INTO pagos (factura_id, metodo_pago, monto, referencia, cajero_id, created_at)
      VALUES (
        v_factura_id,
        (ARRAY['efectivo', 'tarjeta_debito', 'tarjeta_credito', 'transferencia'])[floor(random() * 4 + 1)],
        (SELECT total FROM facturas WHERE id = v_factura_id),
        'PAGO-' || LPAD(i::text, 3, '0'),
        v_admin_id,
        NOW() - (RANDOM() * INTERVAL '30 days')
      );
    END IF;
  END LOOP;
  
  RAISE NOTICE 'Datos de prueba creados exitosamente';
END $$;

SELECT 'Facturas creadas: ' || COUNT(*) FROM facturas;
SELECT 'Pagos registrados: ' || COUNT(*) FROM pagos;
SELECT 'Pedidos entregados: ' || COUNT(*) FROM pedidos WHERE estado = 'entregado';
