// Configuração comum a todos os testes.
export const BASE_URL = __ENV.BASE_URL || 'http://localhost:3000';

// Metas de desempenho (SLOs). Se alguma for ultrapassada, o teste reprova.
export const METAS = {
  http_req_failed: ['rate<0.01'], // menos de 1% de erros
  http_req_duration: ['p(95)<500', 'p(99)<1000'], // 95% das respostas em até 500 ms
  checks: ['rate>0.99'], // mais de 99% das validações aprovadas
  'http_req_duration{rota:listar_produtos}': ['p(95)<400'],
  'http_req_duration{rota:login}': ['p(95)<500'],
  'http_req_duration{rota:cadastrar_usuario}': ['p(95)<600'],
};

// Estatísticas que aparecem no resumo (o padrão do k6 não inclui o p99).
export const ESTATISTICAS = ['avg', 'min', 'med', 'max', 'p(90)', 'p(95)', 'p(99)'];
