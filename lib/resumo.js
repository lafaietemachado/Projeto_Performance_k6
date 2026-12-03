import { textSummary } from 'https://jslib.k6.io/k6-summary/0.1.0/index.js';

/** Gera o resumo no terminal e um JSON com os números, usado na página do relatório. */
export function gerarResumo(nomeDoTeste) {
  return (data) => ({
    stdout: textSummary(data, { indent: ' ', enableColors: true }),
    [`relatorio/${nomeDoTeste}-resumo.json`]: JSON.stringify(data, null, 2),
  });
}
