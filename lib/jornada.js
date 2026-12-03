import http from 'k6/http';
import { check, group, sleep } from 'k6';
import { BASE_URL } from './config.js';

const JSON_HEADERS = { headers: { 'Content-Type': 'application/json' } };

/**
 * Prepara a massa uma única vez antes do teste: um administrador e 10 produtos.
 * Os ids vão para todos os usuários virtuais.
 */
export function prepararMassa() {
  const admin = {
    nome: 'Admin Performance',
    email: `admin.perf.${Date.now()}@teste.com.br`,
    password: 'senha123',
    administrador: 'true',
  };
  http.post(`${BASE_URL}/usuarios`, JSON.stringify(admin), JSON_HEADERS);
  const login = http.post(
    `${BASE_URL}/login`,
    JSON.stringify({ email: admin.email, password: admin.password }),
    JSON_HEADERS,
  );
  const token = login.json('authorization');

  const produtos = [];
  for (let i = 1; i <= 10; i++) {
    const res = http.post(
      `${BASE_URL}/produtos`,
      JSON.stringify({ nome: `Produto Perf ${Date.now()}-${i}`, preco: 10 * i, descricao: 'Massa de performance', quantidade: 100000 }),
      { headers: { 'Content-Type': 'application/json', Authorization: token } },
    );
    produtos.push(res.json('_id'));
  }
  return { produtos };
}

/**
 * Jornada de um cliente: vê a vitrine, abre um produto, cria a conta, faz login e monta o carrinho.
 * Cada etapa tem uma "tag" de rota para medir o tempo de cada endpoint separadamente.
 */
export function jornadaDeCompra(massa) {
  const idProduto = massa.produtos[Math.floor(Math.random() * massa.produtos.length)];
  const email = `cliente.${__VU}.${__ITER}.${Date.now()}@teste.com.br`;
  let token = '';

  group('1. Navegar na vitrine', () => {
    const lista = http.get(`${BASE_URL}/produtos`, { tags: { rota: 'listar_produtos' } });
    check(lista, {
      'vitrine: status 200': (r) => r.status === 200,
      'vitrine: tem produtos': (r) => r.json('quantidade') > 0,
    });

    const produto = http.get(`${BASE_URL}/produtos/${idProduto}`, { tags: { rota: 'buscar_produto' } });
    check(produto, { 'produto: status 200': (r) => r.status === 200 });
  });

  sleep(1); // tempo de leitura do cliente

  group('2. Criar conta e entrar', () => {
    const cadastro = http.post(
      `${BASE_URL}/usuarios`,
      JSON.stringify({ nome: `Cliente ${__VU}`, email, password: 'senha123', administrador: 'false' }),
      { ...JSON_HEADERS, tags: { rota: 'cadastrar_usuario' } },
    );
    check(cadastro, { 'cadastro: status 201': (r) => r.status === 201 });

    const login = http.post(
      `${BASE_URL}/login`,
      JSON.stringify({ email, password: 'senha123' }),
      { ...JSON_HEADERS, tags: { rota: 'login' } },
    );
    check(login, {
      'login: status 200': (r) => r.status === 200,
      'login: devolve token': (r) => String(r.json('authorization')).startsWith('Bearer '),
    });
    token = login.json('authorization');
  });

  sleep(1);

  group('3. Montar e cancelar o carrinho', () => {
    const headers = { 'Content-Type': 'application/json', Authorization: token };
    const carrinho = http.post(
      `${BASE_URL}/carrinhos`,
      JSON.stringify({ produtos: [{ idProduto, quantidade: 1 }] }),
      { headers, tags: { rota: 'criar_carrinho' } },
    );
    check(carrinho, { 'carrinho: status 201': (r) => r.status === 201 });

    // Cancelar devolve o item ao estoque, então a massa não se esgota durante o teste.
    const cancelar = http.del(`${BASE_URL}/carrinhos/cancelar-compra`, null, {
      headers,
      tags: { rota: 'cancelar_compra' },
    });
    check(cancelar, { 'cancelar: status 200': (r) => r.status === 200 });
  });

  sleep(1);
}
