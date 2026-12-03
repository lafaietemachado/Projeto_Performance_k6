// SMOKE: 1 usuário por 30 segundos. Confirma que o script e a API funcionam antes dos testes maiores.
import { METAS, ESTATISTICAS } from '../lib/config.js';
import { prepararMassa, jornadaDeCompra } from '../lib/jornada.js';
import { gerarResumo } from '../lib/resumo.js';

export const options = {
  summaryTrendStats: ESTATISTICAS,
  vus: 1,
  duration: '30s',
  thresholds: METAS,
};

export const setup = prepararMassa;
export default jornadaDeCompra;
export const handleSummary = gerarResumo('smoke');
