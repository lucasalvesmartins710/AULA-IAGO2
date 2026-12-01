const { test, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const bcrypt = require('bcryptjs');

const temporario = fs.mkdtempSync(path.join(os.tmpdir(), 'nexovagas-test-'));
process.env.DB_PATH = path.join(temporario, 'teste.db');
process.env.JWT_SECRET = 'segredo_exclusivo_para_testes_mais_de_16_caracteres';
const db = require('../src/database/db');
const app = require('../src/app');

const hash = bcrypt.hashSync('123456', 4);
db.prepare('INSERT INTO empresas (nome, email, senha_hash) VALUES (?, ?, ?)')
  .run('Empresa Um', 'empresa1@teste.com', hash);
db.prepare('INSERT INTO empresas (nome, email, senha_hash) VALUES (?, ?, ?)')
  .run('Empresa Dois', 'empresa2@teste.com', hash);

const server = app.listen(0);
const endereco = `http://127.0.0.1:${server.address().port}`;

after(() => {
  server.close();
  db.close();
  fs.rmSync(temporario, { recursive: true, force: true });
});

async function request(rota, { method = 'GET', token, body } = {}) {
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  const resposta = await fetch(endereco + rota, {
    method, headers, body: body === undefined ? undefined : JSON.stringify(body)
  });
  return { status: resposta.status, body: await resposta.json().catch(() => ({})) };
}

async function login(email, senha = '123456') {
  return request('/api/auth/login', { method: 'POST', body: { email, senha } });
}

const vagaNova = {
  titulo: 'Engenheiro de Software Júnior',
  tipo: 'hibrido',
  tecnologias: ['JavaScript', 'Node.js'],
  salario: 'R$ 4.500',
  cep: '38400100',
  cidade: 'Uberlândia',
  estado: 'mg',
  descricao: 'Trabalho de desenvolvimento e testes.'
};

test('health e site inicial são públicos', async () => {
  const health = await request('/api/health');
  assert.equal(health.status, 200);
  assert.equal(health.body.projeto, 'NexoVagas');
  const inicio = await fetch(endereco + '/');
  assert.equal(inicio.status, 200);
  assert.match(await inicio.text(), /NexoVagas/);
  const bancoExposto = await fetch(endereco + '/api/data/nexovagas.db');
  assert.equal(bancoExposto.status, 404);
});

test('consulta pública de vagas e validação de filtro', async () => {
  assert.deepEqual((await request('/api/vagas')).body, []);
  assert.equal((await request('/api/vagas?tipo=inexistente')).status, 400);
  assert.equal((await request('/api/cep/123')).status, 400);
  assert.equal((await request('/api/vagas/abc')).status, 400);
});

test('login exige senha correta e devolve token', async () => {
  assert.equal((await login('empresa1@teste.com', 'errada')).status, 401);
  assert.equal((await request('/api/auth/login', { method: 'POST', body: {} })).status, 400);
  const resposta = await login('empresa1@teste.com');
  assert.equal(resposta.status, 200);
  assert.ok(resposta.body.token);
  assert.equal(resposta.body.empresa.nome, 'Empresa Um');
});

test('cadastro rejeita usuário não autenticado e dados inválidos', async () => {
  assert.equal((await request('/api/vagas', { method: 'POST', body: vagaNova })).status, 401);
  const { body: { token } } = await login('empresa1@teste.com');
  assert.equal((await request('/api/vagas', {
    method: 'POST', token, body: { titulo: 'Teste', tipo: 'outro', tecnologias: 'React' }
  })).status, 400);
  assert.equal((await request('/api/vagas', {
    method: 'POST', token, body: { ...vagaNova, cep: '123' }
  })).status, 400);
});

test('cadastro, filtros, edição, restrição por empresa e exclusão', async () => {
  const { body: { token: token1 } } = await login('empresa1@teste.com');
  const { body: { token: token2 } } = await login('empresa2@teste.com');
  const criada = await request('/api/vagas', { method: 'POST', token: token1, body: vagaNova });
  assert.equal(criada.status, 201);
  assert.equal(criada.body.titulo, vagaNova.titulo);
  assert.equal(criada.body.estado, 'MG');
  assert.equal(criada.body.tecnologias, 'JavaScript, Node.js');
  const id = criada.body.id;

  assert.equal((await request('/api/vagas')).body.length, 1);
  assert.equal((await request('/api/vagas?tipo=hibrido&q=Engenheiro')).body.length, 1);
  assert.equal((await request('/api/vagas?tipo=remoto')).body.length, 0);
  assert.equal((await request('/api/vagas/minhas', { token: token1 })).body.length, 1);
  assert.equal((await request('/api/vagas/minhas', { token: token2 })).body.length, 0);
  assert.equal((await request(`/api/vagas/${id}`)).status, 200);

  assert.equal((await request(`/api/vagas/${id}`, {
    method: 'PUT', token: token2, body: vagaNova
  })).status, 404);
  assert.equal((await request(`/api/vagas/${id}`, {
    method: 'DELETE', token: token2
  })).status, 404);
  const editada = await request(`/api/vagas/${id}`, {
    method: 'PUT', token: token1, body: { ...vagaNova, titulo: 'Nova descrição do cargo' }
  });
  assert.equal(editada.status, 200);
  assert.equal(editada.body.titulo, 'Nova descrição do cargo');
  assert.equal((await request(`/api/vagas/${id}`, {
    method: 'DELETE', token: token1
  })).status, 200);
  assert.equal((await request(`/api/vagas/${id}`)).status, 404);
});
