const { Router } = require('express');
const db = require('../database/db');
const autenticar = require('../middleware/auth.middleware');
const validarVaga = require('../utils/validarVaga');

const router = Router();
const campos = `SELECT vagas.*, empresas.nome AS empresa
  FROM vagas JOIN empresas ON empresas.id = vagas.empresa_id`;

function idValido(param) {
  const id = Number(param);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
}

// Listagem pública, com busca opcional e filtro por modalidade.
router.get('/', (req, res) => {
  const q = typeof req.query.q === 'string' ? req.query.q.trim().slice(0, 100) : '';
  const tipo = typeof req.query.tipo === 'string' ? req.query.tipo.trim() : '';
  if (tipo && !['remoto', 'hibrido', 'presencial'].includes(tipo)) {
    return res.status(400).json({ erro: 'Filtro de modalidade inválido.' });
  }
  const where = [];
  const valores = [];
  if (q) {
    where.push('(vagas.titulo LIKE ? OR vagas.tecnologias LIKE ? OR empresas.nome LIKE ? OR vagas.cidade LIKE ?)');
    valores.push(...Array(4).fill(`%${q}%`));
  }
  if (tipo) {
    where.push('vagas.tipo = ?');
    valores.push(tipo);
  }
  const sql = `${campos} ${where.length ? 'WHERE ' + where.join(' AND ') : ''}
    ORDER BY vagas.created_at DESC, vagas.id DESC`;
  return res.json(db.prepare(sql).all(...valores));
});

router.get('/minhas', autenticar, (req, res) => {
  return res.json(db.prepare(`${campos} WHERE vagas.empresa_id = ?
    ORDER BY vagas.created_at DESC, vagas.id DESC`).all(req.empresa.id));
});

router.get('/:id', (req, res) => {
  const id = idValido(req.params.id);
  if (!id) return res.status(400).json({ erro: 'Identificador inválido.' });
  const vaga = db.prepare(`${campos} WHERE vagas.id = ?`).get(id);
  return vaga ? res.json(vaga) : res.status(404).json({ erro: 'Vaga não encontrada.' });
});

router.post('/', autenticar, (req, res) => {
  const { dados, erro } = validarVaga(req.body);
  if (erro) return res.status(400).json({ erro });
  const resultado = db.prepare(`INSERT INTO vagas
    (titulo, empresa_id, tipo, tecnologias, salario, cep, cidade, estado, descricao)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`)
    .run(dados.titulo, req.empresa.id, dados.tipo, dados.tecnologias,
      dados.salario, dados.cep, dados.cidade, dados.estado, dados.descricao);
  const vaga = db.prepare(`${campos} WHERE vagas.id = ?`).get(resultado.lastInsertRowid);
  return res.status(201).json(vaga);
});

router.put('/:id', autenticar, (req, res) => {
  const id = idValido(req.params.id);
  if (!id) return res.status(400).json({ erro: 'Identificador inválido.' });
  const { dados, erro } = validarVaga(req.body);
  if (erro) return res.status(400).json({ erro });
  const resultado = db.prepare(`UPDATE vagas SET
    titulo = ?, tipo = ?, tecnologias = ?, salario = ?, cep = ?, cidade = ?,
    estado = ?, descricao = ?
    WHERE id = ? AND empresa_id = ?`)
    .run(dados.titulo, dados.tipo, dados.tecnologias, dados.salario, dados.cep,
      dados.cidade, dados.estado, dados.descricao, id, req.empresa.id);
  if (!resultado.changes) return res.status(404).json({ erro: 'Vaga não encontrada para esta empresa.' });
  return res.json(db.prepare(`${campos} WHERE vagas.id = ?`).get(id));
});

router.delete('/:id', autenticar, (req, res) => {
  const id = idValido(req.params.id);
  if (!id) return res.status(400).json({ erro: 'Identificador inválido.' });
  const resultado = db.prepare('DELETE FROM vagas WHERE id = ? AND empresa_id = ?')
    .run(id, req.empresa.id);
  if (!resultado.changes) return res.status(404).json({ erro: 'Vaga não encontrada para esta empresa.' });
  return res.json({ mensagem: 'Vaga excluída com sucesso.' });
});

module.exports = router;
