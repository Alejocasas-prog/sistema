-- Actualizar precios a pesos colombianos
UPDATE productos SET precio = 
  CASE 
    WHEN nombre LIKE '%Patacón%' THEN 18000
    WHEN nombre LIKE '%Bandeja%' THEN 28000
    WHEN nombre LIKE '%Arepa%' THEN 12000
    WHEN nombre LIKE '%Sancocho%' THEN 22000
    WHEN nombre LIKE '%Empanada%' THEN 3500
    WHEN nombre LIKE '%Tamales%' THEN 8000
    WHEN nombre LIKE '%Lechona%' THEN 25000
    WHEN nombre LIKE '%Ajiaco%' THEN 20000
    WHEN nombre LIKE '%Chicharrón%' THEN 15000
    WHEN nombre LIKE '%Arroz%' THEN 32000
    ELSE precio * 4000
  END;

-- Mostrar los precios actualizados
SELECT nombre, precio FROM productos ORDER BY nombre;
