// Junta os resumos do k6 (relatorio/*-resumo.json) numa página HTML e no resumo da execução do GitHub Actions.
import fs from 'node:fs';
import path from 'node:path';

const PASTA = 'relatorio';
const NOMES = { smoke: 'Smoke (1 usuário, 30 s)', carga: 'Carga (até 50 usuários, 3 min)', estresse: 'Estresse (até 200 usuários)', pico: 'Pico (5 → 150 usuários em 10 s)' };

const arquivos = fs.existsSync(PASTA) ? fs.readdirSync(PASTA).filter((f) => f.endsWith('-resumo.json')) : [];
const ordem = Object.keys(NOMES);
arquivos.sort((a, b) => ordem.indexOf(a.split('-')[0]) - ordem.indexOf(b.split('-')[0]));

const ms = (v) => (v === undefined ? '–' : `${v.toFixed(0)} ms`);
const pct = (v) => (v === undefined ? '–' : `${(v * 100).toFixed(2)}%`);

const testes = arquivos.map((arquivo) => {
  const id = arquivo.replace('-resumo.json', '');
  const { metrics: m } = JSON.parse(fs.readFileSync(path.join(PASTA, arquivo), 'utf8'));
  const metas = [];
  for (const [metrica, dados] of Object.entries(m)) {
    for (const [regra, r] of Object.entries(dados.thresholds || {})) metas.push({ metrica, regra, ok: r.ok });
  }
  return {
    id,
    nome: NOMES[id] || id,
    aprovado: metas.every((x) => x.ok),
    metas,
    painel: fs.existsSync(path.join(PASTA, `${id}.html`)) ? `${id}.html` : null,
    numeros: {
      'Requisições': m.http_reqs?.values.count ?? 0,
      'Requisições por segundo': (m.http_reqs?.values.rate ?? 0).toFixed(1),
      'Usuários simultâneos (máx.)': m.vus_max?.values.max ?? '–',
      'Jornadas completas': m.iterations?.values.count ?? 0,
      'Tempo médio': ms(m.http_req_duration?.values.avg),
      'p95 (95% das respostas até)': ms(m.http_req_duration?.values['p(95)']),
      'p99': ms(m.http_req_duration?.values['p(99)']),
      'Erros': pct(m.http_req_failed?.values.rate),
      'Validações aprovadas': pct(m.checks?.values.rate),
    },
  };
});

const data = new Date().toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo' });
const cartao = (t) => `
  <section class="card">
    <header><h2>${t.nome}</h2><span class="selo ${t.aprovado ? 'ok' : 'falha'}">${t.aprovado ? 'Aprovado' : 'Reprovado'}</span></header>
    <div class="grade">${Object.entries(t.numeros).map(([k, v]) => `<div><small>${k}</small><b>${v}</b></div>`).join('')}</div>
    <h3>Metas de desempenho</h3>
    <ul>${t.metas.map((x) => `<li class="${x.ok ? 'ok' : 'falha'}">${x.ok ? '✔' : '✘'} <code>${x.metrica}</code> ${x.regra}</li>`).join('')}</ul>
    ${t.painel ? `<a class="botao" href="${t.painel}">Abrir painel completo com gráficos →</a>` : ''}
  </section>`;

const html = `<!DOCTYPE html>
<html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Relatório de performance · k6</title>
<style>
  :root { --bg:#0f1117; --card:#171a23; --borda:#262b38; --texto:#e7e9ee; --suave:#9aa3b5; --ok:#3ecf8e; --falha:#ff5d5d; --roxo:#7d64ff; }
  * { box-sizing: border-box } body { margin:0; font:15px/1.5 system-ui, -apple-system, Segoe UI, Roboto, sans-serif; background:var(--bg); color:var(--texto) }
  main { max-width: 960px; margin: 0 auto; padding: 40px 20px }
  h1 { margin:0 0 4px; font-size: 28px } p.sub { color: var(--suave); margin: 0 0 32px }
  .card { background:var(--card); border:1px solid var(--borda); border-radius:14px; padding:24px; margin-bottom:24px }
  .card header { display:flex; justify-content:space-between; align-items:center; gap:12px } h2 { margin:0; font-size:20px } h3 { font-size:14px; color:var(--suave); margin:20px 0 8px; text-transform:uppercase; letter-spacing:.05em }
  .selo { padding:4px 12px; border-radius:99px; font-weight:600; font-size:13px } .selo.ok { background:#3ecf8e22; color:var(--ok) } .selo.falha { background:#ff5d5d22; color:var(--falha) }
  .grade { display:grid; grid-template-columns:repeat(auto-fill,minmax(170px,1fr)); gap:12px; margin-top:18px }
  .grade div { background:#0f1117; border:1px solid var(--borda); border-radius:10px; padding:12px } .grade small { display:block; color:var(--suave); font-size:12px } .grade b { font-size:20px }
  ul { list-style:none; padding:0; margin:0 } li { padding:4px 0 } li.ok { color:var(--ok) } li.falha { color:var(--falha) } code { color:var(--texto); background:#0f1117; padding:1px 6px; border-radius:5px }
  a { color: var(--roxo) } .botao { display:inline-block; margin-top:16px; font-weight:600; text-decoration:none }
  footer { color:var(--suave); font-size:13px; text-align:center; margin-top:32px }
</style></head>
<body><main>
  <h1>Relatório de performance · API ServeRest</h1>
  <p class="sub">Testes com k6 na jornada de compra do cliente (vitrine → produto → cadastro → login → carrinho). Última execução: ${data}.</p>
  ${testes.map(cartao).join('') || '<p>Nenhum resultado encontrado.</p>'}
  <footer>Projeto de portfólio de <a href="https://github.com/lafaietemachado">Lafaiete Rodrigues Machado</a> · <a href="https://github.com/lafaietemachado/Projeto_Performance_k6">código no GitHub</a></footer>
</main></body></html>`;
fs.mkdirSync(PASTA, { recursive: true });
fs.writeFileSync(path.join(PASTA, 'index.html'), html);

// Resumo na página da execução do GitHub Actions
if (process.env.GITHUB_STEP_SUMMARY) {
  const md = testes.map((t) => `### ${t.aprovado ? '✅' : '❌'} ${t.nome}\n\n| Indicador | Valor |\n|---|---|\n${Object.entries(t.numeros).map(([k, v]) => `| ${k} | ${v} |`).join('\n')}\n`).join('\n');
  fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, `## Relatório de performance (k6)\n\n${md}`);
}
console.log(`Página gerada com ${testes.length} teste(s).`);
