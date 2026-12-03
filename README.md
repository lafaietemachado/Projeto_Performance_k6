# ⚡ Projeto Performance k6: testes de carga na API ServeRest

[![Performance](https://github.com/lafaietemachado/Projeto_Performance_k6/actions/workflows/performance.yml/badge.svg)](https://github.com/lafaietemachado/Projeto_Performance_k6/actions/workflows/performance.yml)
[![Relatório](https://img.shields.io/badge/relat%C3%B3rio-ver%20online-7D64FF?logo=k6&logoColor=white)](https://lafaietemachado.github.io/Projeto_Performance_k6/)

Projeto de portfólio com **testes de performance** usando [k6](https://k6.io) (Grafana) na [ServeRest](https://github.com/ServeRest/ServeRest), uma API REST de loja virtual feita para estudo.

**Autor:** Lafaiete Rodrigues Machado, QA Engineer · [LinkedIn](https://www.linkedin.com/in/lafaietemachado)

> 📊 **Relatório da última execução, com gráficos:** https://lafaietemachado.github.io/Projeto_Performance_k6/

---

## 🎯 O que este projeto mostra

- **Os 4 tipos clássicos de teste de performance**: smoke, carga, estresse e pico
- **Jornada realista do cliente** em vez de "martelar" um único endpoint
- **Metas de desempenho (SLOs) como critério de aprovação**: se o tempo de resposta ou a taxa de erro passar do limite, a pipeline reprova
- **Tempo medido por rota** (vitrine, login, cadastro, carrinho) com tags
- **Execução contínua no GitHub Actions** com painel de gráficos publicado

## 🛒 Jornada simulada (cada usuário virtual repete)

1. Abre a vitrine (`GET /produtos`) e um produto (`GET /produtos/{id}`)
2. Cria a conta (`POST /usuarios`) e faz login (`POST /login`)
3. Monta o carrinho (`POST /carrinhos`) e cancela a compra (`DELETE /carrinhos/cancelar-compra`), devolvendo o estoque
4. Entre as etapas, espera 1 segundo, como um cliente lendo a tela

## 🧪 Tipos de teste

| Teste | Perfil de usuários | Pergunta que responde | Quando roda |
|---|---|---|---|
| **Smoke** | 1 usuário por 30 s | O script e a API funcionam? | Sempre, antes dos outros |
| **Carga** | sobe até 50 e mantém | A API aguenta o movimento normal dentro das metas? | A cada push e toda segunda |
| **Estresse** | 50 → 100 → 150 → 200 | Onde a API começa a degradar? | Sob demanda |
| **Pico** | 5 → 150 em 10 s | A API aguenta uma promoção relâmpago e se recupera? | Sob demanda |

## 🎯 Metas de desempenho (carga)

| Meta | Limite |
|---|---|
| Taxa de erros | menor que 1% |
| Tempo de resposta p95 (95% das requisições) | até 500 ms |
| Tempo de resposta p99 | até 1 s |
| Vitrine (`GET /produtos`) p95 | até 400 ms |
| Login p95 | até 500 ms |
| Validações (checks) aprovadas | mais de 99% |

## ▶️ Como executar

Pré-requisitos: [k6 instalado](https://grafana.com/docs/k6/latest/set-up/install-k6/) e Node.js 18+.

```bash
# 1. Subir a API localmente (o ServeRest público não permite teste de carga)
npx serverest --nodoc

# 2. Em outro terminal
mkdir -p relatorio
k6 run testes/smoke.js
K6_WEB_DASHBOARD=true K6_WEB_DASHBOARD_EXPORT=relatorio/carga.html k6 run testes/carga.js

# 3. Gerar a página com o resumo
node scripts/gerar-pagina.mjs
```

No GitHub, os testes de estresse e pico rodam pela aba **Actions → Testes de performance (k6) → Run workflow**.

## 📁 Estrutura

```
├── .github/workflows/performance.yml   # Sobe a API, roda smoke + carga e publica o relatório
├── lib/
│   ├── config.js                       # URL e metas de desempenho
│   ├── jornada.js                      # Massa de dados e jornada do cliente
│   └── resumo.js                       # Resumo em JSON de cada execução
├── scripts/gerar-pagina.mjs            # Monta a página do relatório
└── testes/
    ├── smoke.js
    ├── carga.js
    ├── estresse.js
    └── pico.js
```

## 💡 Decisões de projeto

- **API local**: o ServeRest público pede expressamente que não se faça teste de carga nele. Rodar a API no próprio CI respeita essa regra e deixa o resultado reproduzível.
- **Massa preparada no `setup`**: produtos com estoque alto e cancelamento do carrinho no fim da jornada, para o teste não falhar por falta de estoque.
- **Metas por rota**: uma média geral boa pode esconder uma rota lenta. As tags mostram o tempo de cada endpoint.
