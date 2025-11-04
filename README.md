# Teste de Performance K6 + TypeScript

## 🎯 Objetivo
Teste de performance para compra de passagem aérea:
- **Meta**: 250 RPS com 90th percentil < 2s
- **URL**: https://www.blazedemo.com

## 📁 Estrutura
```
src/
├── tests/
│   ├── load-test.ts      # Teste de carga (350 VUs)
│   └── spike-test.ts     # Teste de pico (800 VUs)  
├── utils/
│   └── test-helpers.ts   # Helpers e dados
└── types/
    └── index.ts          # Definições TypeScript
```

## ⚡ Instalação e Uso

### Instalar K6 e Node.js

#### 🐧 Linux (Ubuntu/Debian)
```bash
# K6
sudo gpg -k
sudo gpg --no-default-keyring --keyring /usr/share/keyrings/k6-archive-keyring.gpg --keyserver hkp://keyserver.ubuntu.com:80 --recv-keys C5AD17C747E3415A3642D57D77C6C491D6AC1D69
echo "deb [signed-by=/usr/share/keyrings/k6-archive-keyring.gpg] https://dl.k6.io/deb stable main" | sudo tee /etc/apt/sources.list.d/k6.list
sudo apt-get update
sudo apt-get install k6

# Node.js
sudo apt install nodejs npm
```

#### 🍎 macOS
```bash
# K6 (via Homebrew)
brew install k6

# Node.js (via Homebrew)
brew install node
```

#### 🪟 Windows
```powershell
# K6 (via Chocolatey)
choco install k6

# Node.js (via Chocolatey)
choco install nodejs

# Ou baixe diretamente:
# K6: https://github.com/grafana/k6/releases
# Node.js: https://nodejs.org/
```

### Setup do Projeto
```bash
npm install
npm run build
```

### Executar Testes
```bash
# Teste de carga principal
npm run teste-carga

# Teste de pico
npm run teste-pico
```

## 📊 Fluxo Testado

1. **Homepage** → 2. **Buscar Voos** → 3. **Selecionar** → 4. **Comprar**

**Dados dinâmicos**: Cidades, nomes brasileiros, cartões de teste válidos.

## � Resultados

📊 **[Ver Análise Completa de Performance](./reports/analise-resultados.md)**

**Status Atual**: ✅ **Meta Atingida!**
- **257 RPS** (meta: 250 RPS) 
- **P90: 1.82s** (meta: <2s)
- **0% erros** em 21k+ requisições

## �🔧 Configuração

### Thresholds
```javascript
thresholds: {
    http_req_duration: ['p(90)<=2000'],
    http_reqs: ['rate>=250'], 
    errors: ['rate<0.01']
}
```