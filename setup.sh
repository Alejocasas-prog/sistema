#!/bin/bash

# Script de configuración rápida del sistema de restaurante
# Ejecutar con: bash setup.sh

set -e

echo "🍽️  Sistema PRM - Configuración Automática"
echo "=========================================="
echo ""

# Colores
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Verificar PostgreSQL
echo -e "${YELLOW}[1/5]${NC} Verificando PostgreSQL..."
if ! command -v psql &> /dev/null; then
    echo -e "${RED}❌ PostgreSQL no está instalado${NC}"
    echo "Instala PostgreSQL con: sudo apt install postgresql postgresql-contrib"
    exit 1
fi
echo -e "${GREEN}✅ PostgreSQL encontrado${NC}"
echo ""

# Verificar Node.js
echo -e "${YELLOW}[2/5]${NC} Verificando Node.js..."
if ! command -v node &> /dev/null; then
    echo -e "${RED}❌ Node.js no está instalado${NC}"
    echo "Instala Node.js desde: https://nodejs.org"
    exit 1
fi
echo -e "${GREEN}✅ Node.js $(node -v) encontrado${NC}"
echo ""

# Crear base de datos
echo -e "${YELLOW}[3/5]${NC} Configurando base de datos..."
echo "Ingresa la contraseña de PostgreSQL cuando se solicite"
echo ""

sudo -u postgres psql << EOF
-- Crear base de datos y usuario
DROP DATABASE IF EXISTS restaurant_db;
DROP USER IF EXISTS restaurant_user;

CREATE DATABASE restaurant_db;
CREATE USER restaurant_user WITH PASSWORD 'admin123';
GRANT ALL PRIVILEGES ON DATABASE restaurant_db TO restaurant_user;

\c restaurant_db
GRANT ALL ON SCHEMA public TO restaurant_user;
EOF

if [ $? -eq 0 ]; then
    echo -e "${GREEN}✅ Base de datos creada${NC}"
else
    echo -e "${RED}❌ Error creando base de datos${NC}"
    exit 1
fi
echo ""

# Ejecutar schema
echo -e "${YELLOW}[4/5]${NC} Creando tablas y datos de prueba..."
sudo -u postgres psql -d restaurant_db -f database/schema.sql > /dev/null 2>&1

if [ $? -eq 0 ]; then
    echo -e "${GREEN}✅ Tablas creadas exitosamente${NC}"
else
    echo -e "${RED}❌ Error ejecutando schema${NC}"
    exit 1
fi
echo ""

# Instalar dependencias
echo -e "${YELLOW}[5/5]${NC} Instalando dependencias de Node.js..."
if [ -f "package.json" ]; then
    npm install > /dev/null 2>&1
    echo -e "${GREEN}✅ Dependencias instaladas${NC}"
else
    echo -e "${RED}❌ package.json no encontrado${NC}"
    exit 1
fi
echo ""

# Verificar instalación
echo -e "${YELLOW}Verificando instalación...${NC}"
TABLE_COUNT=$(psql -U restaurant_user -d restaurant_db -t -c "SELECT COUNT(*) FROM information_schema.tables WHERE table_schema = 'public';" 2>/dev/null)

if [ $? -eq 0 ]; then
    echo -e "${GREEN}✅ Instalación completada exitosamente${NC}"
    echo ""
    echo "=========================================="
    echo -e "${GREEN}🎉 Sistema listo para usar${NC}"
    echo "=========================================="
    echo ""
    echo "📊 Base de datos: restaurant_db"
    echo "👤 Usuario: restaurant_user"
    echo "🔑 Contraseña: admin123"
    echo "📋 Tablas creadas: $TABLE_COUNT"
    echo ""
    echo "🚀 Para iniciar el sistema ejecuta:"
    echo -e "   ${YELLOW}npm run dev${NC}"
    echo ""
    echo "🌐 URL: http://localhost:4321"
    echo ""
    echo "👥 Usuarios de prueba (contraseña: admin123):"
    echo "   • Admin: admin@restaurant.com"
    echo "   • Mesero: juan.mesero@restaurant.com"
    echo "   • Cocinero: carlos.cocina@restaurant.com"
    echo "   • Cajero: ana.caja@restaurant.com"
    echo ""
else
    echo -e "${RED}❌ Error en la verificación${NC}"
    exit 1
fi
