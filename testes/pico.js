// PICO (spike): de 5 para 150 usuários em 10 segundos, como numa promoção relâmpago.
import { ESTATISTICAS } from '../lib/config.js';
import { prepararMassa, jornadaDeCompra } from '../lib/jornada.js';
import { gerarResumo } from '../lib/resumo.js';

export const options = {
  summaryTrendStats: ESTATISTICAS,
  stages: [
    { duration: '20s', target: 5 },
    { duration: '10s', target: 150 }, // pico repentino
    { duration: '1m', target: 150 },
    { duration: '10s', target: 5 }, // volta ao normal
    { duration: '30s', target: 5 }, // a API se recupera?
    { duration: '10s', target: 0 },
  ],
  thresholds: {
    http_req_failed: ['rate<0.05'],
    http_req_duration: ['p(95)<2000'],
  },
};

export const setup = prepararMassa;
export default jornadaDeCompra;
export const handleSummary = gerarResumo('pico');
