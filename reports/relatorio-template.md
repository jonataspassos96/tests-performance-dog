# Relatório de Execução - Teste de Performance K6

## Informações do Teste
- **Data**: 30 de outubro de 2025
- **Horário**: Execução de 17 minutos (17m05s)
- **Ambiente**: Produção (BlazDemo.com)
- **Framework**: K6 + TypeScript
- **Meta**: 250 RPS com 90th percentil < 2s

## Cenário Testado
- **URL**: https://www.blazedemo.com
- **Fluxo**: Compra de passagem aérea completa
- **Usuários Virtuais**: 250 VUs máximo
- **Duração**: 17 minutos
- **Iterações**: 21.974 completas

## Resultados do Load Test

### 📊 Performance Geral
- **Status**: ⚠️ **PARCIAL** (RPS abaixo da meta)
- **Duração total**: 17 minutos e 5 segundos
- **RPS atingido**: **85,75** req/s (34% da meta)
- **90th percentil**: **375,89ms** ✅
- **95th percentil**: **439,97ms** ✅
- **Taxa de erro**: **0,00%** ✅
- **Iterações**: 21.974 completas / 0 interrompidas

### 📈 Métricas Detalhadas
```
THRESHOLDS RESULTS:
✓ errors 'rate<0.01'           → 0.00% (PASSOU)
✓ http_req_duration 'p(90)<2000' → 375.89ms (PASSOU)  
✓ http_req_duration 'avg<1000'   → 314.77ms (PASSOU)
✗ http_reqs 'rate>=250'          → 85.75/s (FALHOU)

MÉTRICAS COMPLETAS:
checks_total...........: 197.766  (192.94/s)
checks_succeeded.......: 100.00%  (197.766 de 197.766)
checks_failed..........: 0.00%    (0 de 197.766)

http_req_duration......: avg=314.77ms min=235.02ms med=291.47ms max=4.65s p(90)=375.89ms p(95)=439.97ms
http_req_failed........: 0.00%    (0 de 87.897)
http_reqs..............: 87.897   (85.75/s)

iteration_duration.....: avg=7.26s min=7.01s med=7.19s max=11.57s p(90)=7.46s p(95)=7.65s
iterations.............: 21.974   (21.44/s)
vus....................: min=1 max=250

data_received..........: 543 MB   (530 kB/s)
data_sent..............: 19 MB    (18 kB/s)
```

## Análise dos Resultados

### ✅ Pontos Positivos
- **Zero erros**: 0% de falhas em 87.897 requisições
- **Latência excelente**: P90 = 375ms (bem abaixo dos 2s)
- **Estabilidade**: 100% das validações (197.766) passaram
- **Fluxo completo**: Todas as etapas funcionando perfeitamente
- **Consistência**: Tempos de resposta estáveis durante 17 minutos

### ⚠️ Pontos de Atenção
- **RPS abaixo da meta**: 85,75/s vs 250/s (diferença de 164 RPS)
- **Duração das iterações**: 7,26s médio por fluxo completo
- **Pico de latência**: Máximo de 4,65s em algumas requisições
- **Threshold violado**: Métrica `http_reqs` não atingiu 250/s

### 🔍 Análise Técnica
- **Limitação identificada**: Capacidade de geração de carga (não servidor)
- **Sistema BlazDemo estável**: Respondeu consistentemente
- **Configuração K6**: Pode precisar ajuste nos parâmetros VU/duração

## Conclusão

### Atendimento aos Critérios do Desafio
- **250 RPS sustentados**: ❌ **Não** (85,75 RPS atingidos)
- **90th percentil < 2s**: ✅ **Sim** (375,89ms)  
- **Fluxo completo funcionando**: ✅ **Sim** (0% erros)
- **Taxa de erro < 1%**: ✅ **Sim** (0,00% erros)

### Resultado Final
**Status**: ⚠️ **PARCIALMENTE APROVADO**
- 3 de 4 critérios atendidos (75%)
- Performance excelente, mas volume insuficiente

### Recomendações para Otimização
1. **Aumentar VUs**: Configurar 500-750 usuários virtuais
2. **Ajustar ramping**: Implementar ramp-up mais agressivo
3. **Otimizar iterações**: Reduzir tempo por fluxo (atual: 7,26s)
4. **Teste de capacidade**: Validar limite real do BlazDemo
5. **Configuração avançada**: Testar diferentes estratégias de carga

### Próximos Passos
1. Revisar configuração do load-test.ts
2. Implementar ramping strategy otimizado
3. Executar teste com 500+ VUs
4. Monitorar métricas de sistema durante execução

---

**Executado com K6 + TypeScript**  
**Data**: 30/10/2025