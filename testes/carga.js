// CARGA: simula o movimento esperado de um dia normal (até 50 usuários simultâneos).
import { METAS, ESTATISTICAS } from '../lib/config.js';
import { prepararMassa, jornadaDeCompra } from '../lib/jornada.js';
import { gerarResumo } from '../lib/resumo.js';

export const options = {
  summaryTrendStats: ESTATISTICAS,
  stages: [
    { duration: '30s', target: 20 }, // aquecimento
    { duration: '1m', target: 50 }, // sobe até o pico esperado
    { duration: '1m', target: 50 }, // mantém o pico
    { duration: '30s', target: 0 }, // desce
  ],
  thresholds: METAS,
};

export const setup = prepararMassa;
export default jornadaDeCompra;
export const handleSummary = gerarResumo('carga');
