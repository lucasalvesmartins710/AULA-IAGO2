const { Router } = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../database/db');

const router = Router();
router.post('/login', (req, res) => {
  const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  const senha = typeof req.body?.senha === 'string' ? req.body.senha : '';
  if (!email || !senha) {
    return res.status(400).json({ erro: 'Informe o e-mail e a senha.' });
  }

  const empresa = db.prepare('SELECT id, nome, email, senha_hash FROM empresas WHERE email = ?').get(email);
  if (!empresa || !bcrypt.compareSync(senha, empresa.senha_hash)) {
    return res.status(401).json({ erro: 'E-mail ou senha incorretos.' });
  }
  const dados = { id: empresa.id, nome: empresa.nome, email: empresa.email };
  const token = jwt.sign(dados, process.env.JWT_SECRET, { algorithm: 'HS256', expiresIn: '8h' });
  return res.json({ token, empresa: dados });
});

module.exports = router;
