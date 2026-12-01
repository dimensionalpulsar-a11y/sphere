#!/usr/bin/env bash
set -e

echo "============================================================"
echo "  ESFERA DE HODGE-BOHR — INICIANDO SIMULADOR 3D"
echo "============================================================"

# Compilar motor Java si java está instalado
if command -v javac &> /dev/null && command -v java &> /dev/null; then
  echo "Compilando motor de ciclos algebraicos (Java 21)..."
  mkdir -p hodge-conjecture-engine/bin
  javac -d hodge-conjecture-engine/bin -sourcepath hodge-conjecture-engine/src hodge-conjecture-engine/src/com/hodge/Main.java
  java -cp hodge-conjecture-engine/bin com.hodge.Main moebius-vortex/public/hodge-results.json
else
  echo "[AVISO] Java no detectado en PATH; ejecutando con resultados previos..."
fi

echo "Iniciando simulador 3D Web (Vite + React)..."
cd moebius-vortex
if [ ! -d "node_modules" ]; then
  npm install
fi
npm run dev
