process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'segredo-de-teste';

import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';

const { iniciarBanco, pool } = await import('../src/db.js');
const { criarApp } = await import('../src/app.js');
const { limparCacheCotacao } = await import('../src/services/cotacao.js');

let servidor;
let base;
const fetchReal = globalThis.fetch;

function simularExternas({ awesomeOk = true, viacep = 'ok' } = {}) {
  globalThis.fetch = async (url, opts) => {
    const u = String(url);
    if (u.includes('economia.awesomeapi.com.br')) {
      if (!awesomeOk) return new Response('erro', { status: 500 });
      return Response.json({ USDBRL: { bid: '5.00', create_date: '2026-11-27 10:00:00' } });
    }
    if (u.includes('open.er-api.com')) return Response.json({ rates: { BRL: 5.2 } });
    if (u.includes('viacep.com.br')) {
      if (viacep === 'fora') throw new Error('sem rede');
      if (u.includes('99999999')) return Response.json({ erro: true });
      return Response.json({ logradouro: 'Praça da Sé', bairro: 'Sé', localidade: 'São Paulo', uf: 'SP' });
    }
    return fetchReal(url, opts);
  };
}

async function api(caminho, { metodo = 'GET', corpo, token } = {}) {
  const resp = await fetchReal(base + caminho, {
    method: metodo,
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: corpo ? JSON.stringify(corpo) : undefined,
  });
  const texto = await resp.text();
  return { status: resp.status, dados: texto ? JSON.parse(texto) : null };
}

before(async () => {
  await pool.query('DROP TABLE IF EXISTS pedido_itens, pedidos, carrinho_itens, mensagens_contato, produtos, usuarios CASCADE');
  await iniciarBanco();
  servidor = criarApp().listen(0);
  base = `http://127.0.0.1:${servidor.address().port}`;
  simularExternas();
});

after(async () => {
  globalThis.fetch = fetchReal;
  servidor.close();
  await pool.end();
});

test('autenticação: cadastro, login duplicado, senha errada e rota protegida', async () => {
  let r = await api('/api/auth/register', { metodo: 'POST', corpo: { nome: 'Ana', email: 'ana@teste.com', senha: '123456' } });
  assert.equal(r.status, 201);
  assert.ok(r.dados.token);
  assert.equal(r.dados.usuario.role, 'cliente');
  assert.equal(r.dados.usuario.senha_hash, undefined);

  r = await api('/api/auth/register', { metodo: 'POST', corpo: { nome: 'Ana', email: 'ana@teste.com', senha: '123456' } });
  assert.equal(r.status, 409);

  r = await api('/api/auth/register', { metodo: 'POST', corpo: { nome: 'A', email: 'x', senha: '1' } });
  assert.equal(r.status, 400);
  assert.ok(r.dados.detalhes.email && r.dados.detalhes.senha);

  r = await api('/api/auth/login', { metodo: 'POST', corpo: { email: 'ana@teste.com', senha: 'errada' } });
  assert.equal(r.status, 401);

  r = await api('/api/auth/login', { metodo: 'POST', corpo: { email: 'ana@teste.com', senha: '123456' } });
  assert.equal(r.status, 200);

  assert.equal((await api('/api/auth/me')).status, 401);
  assert.equal((await api('/api/auth/me', { token: r.dados.token })).dados.usuario.email, 'ana@teste.com');
  assert.equal((await api('/api/auth/me', { token: 'lixo' })).status, 401);
});

test('produtos: listagem pública, filtros e CRUD restrito ao admin', async () => {
  let r = await api('/api/produtos');
  assert.equal(r.status, 200);
  assert.equal(r.dados.length, 7);

  r = await api('/api/produtos?categoria=touhou');
  assert.equal(r.dados.length, 4);
  r = await api('/api/produtos?preco=ate150');
  assert.ok(r.dados.every((p) => p.preco <= 150));
  r = await api('/api/produtos?preco=acima250&disponibilidade=esgotado');
  assert.equal(r.dados.length, 1);
  r = await api('/api/produtos?busca=kuromi');
  assert.equal(r.dados.length, 1);
  r = await api('/api/produtos?destaque=true');
  assert.equal(r.dados.length, 3);
  assert.equal((await api('/api/produtos/9999')).status, 404);

  const novo = { nome: 'Pelúcia Teste', categoria: 'outros', preco: 99.9, imagem: '/img/x.png', ano: 2024, valor_usd: 20 };
  const cliente = (await api('/api/auth/login', { metodo: 'POST', corpo: { email: 'ana@teste.com', senha: '123456' } })).dados.token;
  assert.equal((await api('/api/produtos', { metodo: 'POST', corpo: novo })).status, 401);
  assert.equal((await api('/api/produtos', { metodo: 'POST', corpo: novo, token: cliente })).status, 403);

  const admin = (await api('/api/auth/login', { metodo: 'POST', corpo: { email: 'admin@cheshire.com', senha: 'admin123' } })).dados.token;
  r = await api('/api/produtos', { metodo: 'POST', corpo: { ...novo, preco: -1 }, token: admin });
  assert.equal(r.status, 400);

  r = await api('/api/produtos', { metodo: 'POST', corpo: novo, token: admin });
  assert.equal(r.status, 201);
  const id = r.dados.id;
  assert.equal(r.dados.preco, 99.9);

  r = await api(`/api/produtos/${id}`, { metodo: 'PUT', corpo: { ...novo, nome: 'Pelúcia Editada', preco: 120 }, token: admin });
  assert.equal(r.status, 200);
  assert.equal(r.dados.nome, 'Pelúcia Editada');

  assert.equal((await api(`/api/produtos/${id}`, { metodo: 'DELETE', token: admin })).status, 204);
  assert.equal((await api(`/api/produtos/${id}`)).status, 404);
});

test('carrinho e pedidos: CRUD por usuário, frete e checkout com ViaCEP', async () => {
  const token = (await api('/api/auth/login', { metodo: 'POST', corpo: { email: 'ana@teste.com', senha: '123456' } })).dados.token;
  assert.equal((await api('/api/carrinho')).status, 401);

  const produtos = (await api('/api/produtos')).dados;
  const barato = produtos.find((p) => p.nome.startsWith('Gato Cheshire')); // 139,90
  const esgotado = produtos.find((p) => p.disponibilidade === 'esgotado');

  assert.equal((await api('/api/carrinho', { metodo: 'POST', corpo: { produto_id: esgotado.id }, token })).status, 409);
  assert.equal((await api('/api/carrinho', { metodo: 'POST', corpo: { produto_id: 9999 }, token })).status, 404);
  assert.equal((await api('/api/carrinho', { metodo: 'POST', corpo: { produto_id: barato.id, quantidade: 0 }, token })).status, 400);

  let r = await api('/api/carrinho', { metodo: 'POST', corpo: { produto_id: barato.id }, token });
  assert.equal(r.status, 201);
  r = await api('/api/carrinho', { metodo: 'POST', corpo: { produto_id: barato.id, quantidade: 1 }, token });
  assert.equal(r.dados.itens[0].quantidade, 2); // soma ao existente
  assert.equal(r.dados.subtotal, 279.8);
  assert.equal(r.dados.frete, 25);
  assert.equal(r.dados.total, 304.8);

  r = await api(`/api/carrinho/${barato.id}`, { metodo: 'PUT', corpo: { quantidade: 3 }, token });
  assert.equal(r.dados.subtotal, 419.7);
  assert.equal(r.dados.frete, 0); // acima de R$ 350: frete grátis

  // carrinho é por usuário
  const outro = (await api('/api/auth/register', { metodo: 'POST', corpo: { nome: 'Beto', email: 'beto@teste.com', senha: '123456' } })).dados.token;
  assert.equal((await api('/api/carrinho', { token: outro })).dados.itens.length, 0);

  // checkout
  assert.equal((await api('/api/pedidos', { metodo: 'POST', corpo: { cep: '123' }, token })).status, 400);
  assert.equal((await api('/api/pedidos', { metodo: 'POST', corpo: { cep: '99999-999' }, token })).status, 404);
  r = await api('/api/pedidos', { metodo: 'POST', corpo: { cep: '01001-000' }, token });
  assert.equal(r.status, 201);
  assert.equal(r.dados.total, 419.7);
  assert.match(r.dados.endereco, /São Paulo\/SP/);
  assert.equal((await api('/api/carrinho', { token })).dados.itens.length, 0);

  const lista = (await api('/api/pedidos', { token })).dados;
  assert.equal(lista.length, 1);
  assert.equal(lista[0].itens[0].quantidade, 3);
  assert.equal((await api('/api/pedidos', { token: outro })).dados.length, 0);

  assert.equal((await api('/api/pedidos', { metodo: 'POST', corpo: { cep: '01001000' }, token })).status, 400); // vazio

  // remover item
  await api('/api/carrinho', { metodo: 'POST', corpo: { produto_id: barato.id }, token });
  assert.equal((await api(`/api/carrinho/${barato.id}`, { metodo: 'DELETE', token })).dados.itens.length, 0);
  assert.equal((await api(`/api/carrinho/${barato.id}`, { metodo: 'DELETE', token })).status, 404);
});

test('checkout segue sem endereço quando a ViaCEP está fora do ar', async () => {
  simularExternas({ viacep: 'fora' });
  const token = (await api('/api/auth/login', { metodo: 'POST', corpo: { email: 'ana@teste.com', senha: '123456' } })).dados.token;
  const p = (await api('/api/produtos')).dados[0];
  await api('/api/carrinho', { metodo: 'POST', corpo: { produto_id: p.id }, token });
  const r = await api('/api/pedidos', { metodo: 'POST', corpo: { cep: '01001000' }, token });
  assert.equal(r.status, 201);
  assert.equal(r.dados.endereco, null);
  simularExternas();
});

test('API externa: cotação, ranking, CEP e fallback entre fontes', async () => {
  limparCacheCotacao();
  let r = await api('/api/cotacao');
  assert.equal(r.dados.valor, 5);
  assert.equal(r.dados.fonte, 'AwesomeAPI');
  assert.equal(r.dados.fallback, false);

  r = await api('/api/ranking');
  assert.equal(r.dados.itens[0].posicao, 1);
  assert.equal(r.dados.itens[0].valor_usd, 95);
  assert.equal(r.dados.itens[0].valor_brl, 475); // 95 * 5,00
  const usd = r.dados.itens.map((i) => i.valor_usd);
  assert.deepEqual(usd, [...usd].sort((a, b) => b - a));

  limparCacheCotacao();
  simularExternas({ awesomeOk: false });
  r = await api('/api/cotacao');
  assert.equal(r.dados.fonte, 'Open ER-API');
  assert.equal(r.dados.valor, 5.2);

  r = await api('/api/cep/01001-000');
  assert.equal(r.dados.cidade, 'São Paulo');
  assert.equal((await api('/api/cep/99999999')).status, 404);
  assert.equal((await api('/api/cep/12')).status, 400);
  simularExternas();
});

test('contato: público, validação e leitura somente pelo admin', async () => {
  const msg = { nome: 'Carla', email: 'carla@teste.com', cidade: 'Porto Alegre', categoria: 'sanrio', faixa_preco: 'ate150', mensagem: 'Olá!' };
  let r = await api('/api/contato', { metodo: 'POST', corpo: { ...msg, email: 'ruim' } });
  assert.equal(r.status, 400);
  r = await api('/api/contato', { metodo: 'POST', corpo: msg });
  assert.equal(r.status, 201);

  assert.equal((await api('/api/contato')).status, 401);
  const cliente = (await api('/api/auth/login', { metodo: 'POST', corpo: { email: 'ana@teste.com', senha: '123456' } })).dados.token;
  assert.equal((await api('/api/contato', { token: cliente })).status, 403);

  const admin = (await api('/api/auth/login', { metodo: 'POST', corpo: { email: 'admin@cheshire.com', senha: 'admin123' } })).dados.token;
  r = await api('/api/contato', { token: admin });
  assert.equal(r.dados.length, 1);
  assert.equal((await api(`/api/contato/${r.dados[0].id}`, { metodo: 'DELETE', token: admin })).status, 204);
});

test('rota inexistente e JSON inválido', async () => {
  assert.equal((await api('/api/nada')).status, 404);
  const resp = await fetchReal(`${base}/api/auth/login`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{quebrado' });
  assert.equal(resp.status, 400);
});
