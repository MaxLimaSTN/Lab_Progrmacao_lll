#!/bin/bash

# 🚀 Script de inicialização rápida do projeto CRUD Matrizes

echo "╔════════════════════════════════════════════════════════════╗"
echo "║                                                            ║"
echo "║         🔷 CRUD API de Matrizes - Quick Start 🔷          ║"
echo "║                                                            ║"
echo "╚════════════════════════════════════════════════════════════╝"
echo ""

# Cores para output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Verificar se node_modules existe
if [ ! -d "node_modules" ]; then
    echo -e "${YELLOW}📦 Instalando dependências...${NC}"
    npm install
    if [ $? -eq 0 ]; then
        echo -e "${GREEN}✅ Dependências instaladas com sucesso!${NC}"
    else
        echo -e "${RED}❌ Erro ao instalar dependências${NC}"
        exit 1
    fi
else
    echo -e "${GREEN}✅ Dependências já estão instaladas${NC}"
fi

echo ""

# Verificar se banco de dados existe
if [ ! -f "matrizes.db" ]; then
    echo -e "${YELLOW}📊 Criando banco de dados e populando dados iniciais...${NC}"
    npm run seed
    if [ $? -eq 0 ]; then
        echo -e "${GREEN}✅ Banco de dados criado com sucesso!${NC}"
    else
        echo -e "${RED}❌ Erro ao criar banco de dados${NC}"
        exit 1
    fi
else
    echo -e "${GREEN}✅ Banco de dados já existe${NC}"
    read -p "Deseja resetar o banco de dados? (s/n) " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Ss]$ ]]; then
        echo -e "${YELLOW}🔄 Resetando banco de dados...${NC}"
        npm run seed
    fi
fi

echo ""
echo -e "${BLUE}╔════════════════════════════════════════════════════════════╗${NC}"
echo -e "${BLUE}║              🎯 Iniciando o servidor...                    ║${NC}"
echo -e "${BLUE}╚════════════════════════════════════════════════════════════╝${NC}"
echo ""
echo -e "${YELLOW}📋 Informações:${NC}"
echo -e "   ${GREEN}✓${NC} Servidor: http://localhost:3000"
echo -e "   ${GREEN}✓${NC} API REST: http://localhost:3000/api"
echo -e "   ${GREEN}✓${NC} Banco: SQLite (matrizes.db)"
echo -e "   ${GREEN}✓${NC} Postman: Importe 'Postman_Collection.json'"
echo ""
echo -e "${YELLOW}📚 Documentação:${NC}"
echo -e "   ${GREEN}✓${NC} README.md      - Guia completo"
echo -e "   ${GREEN}✓${NC} QUICKSTART.md  - Início rápido"
echo -e "   ${GREEN}✓${NC} POSTMAN.md     - Guia do Postman"
echo -e "   ${GREEN}✓${NC} TESTES.md      - Exemplos de testes"
echo -e "   ${GREEN}✓${NC} ARQUITETURA.md - Arquitetura do projeto"
echo ""
echo -e "${YELLOW}🌐 Abra seu navegador:${NC}"
echo -e "   http://localhost:3000"
echo ""
echo -e "${BLUE}════════════════════════════════════════════════════════════${NC}"
echo ""

# Iniciar servidor
npm start
