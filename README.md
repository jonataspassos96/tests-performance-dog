# Teste de Performance K6 + TypeScript

## 🎯 Objetivo
Teste de performance para compra de passagem aérea:
- **Meta**: 250 RPS com 90th percentil < 2s
- **URL**: https://www.blazedemo.com

## � Como Usar

### Pré-requisitos
```bash
# Instalar K6
sudo snap install k6

# Instalar Node.js (se necessário)
sudo apt install nodejs npm
```

### Executar Teste
```bash
npm start
```

Isso vai:
1. Instalar dependências
2. Compilar TypeScript 
3. Executar teste de carga

## � Comandos Úteis
```bash
npm run build    # Compilar apenas
npm test         # Executar teste principal
```