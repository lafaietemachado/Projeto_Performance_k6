// ESTRESSE: aumenta a carga além do esperado (até 200 usuários) para descobrir onde a API começa a degradar.
import { ESTATISTICAS } from '../lib/config.js';
import { prepararMassa, jornadaDeCompra } from '../lib/jornada.js';
import { gerarResumo } from '../lib/resumo.js';

export const options = {
  summaryTrendStats: ESTATISTICAS,
  stages: [
    { duration: '1m', target: 50 },
    { duration: '1m', target: 100 },
    { duration: '1m', target: 150 },
    { duration: '1m', target: 200 },
    { duration: '1m', target: 0 },
  ],
  // No estresse as metas são mais largas: o objetivo é observar, não reprovar.
  thresholds: {
    http_req_failed: ['rate<0.05'],
    http_req_duration: ['p(95)<2000'],
  },
};

export const setup = prepararMassa;
export default jornadaDeCompra;
export const handleSummary = gerarResumo('estresse');
