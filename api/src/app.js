const express = require('express');
const path = require('node:path');
require('./database/db');

const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '50kb' }));

app.get('/api/health', (_req, res) => res.json({ status: 'ok', projeto: 'NexoVagas' }));
app.use('/api/auth', require('./routes/auth.routes'));
app.use('/api/vagas', require('./routes/vagas.routes'));
app.use('/api/cep', require('./routes/cep.routes'));

// Publicamos apenas a interface. A pasta api, o banco e o .env nunca são servidos.
const siteRoot = path.join(__dirname, '../..');
app.get('/', (_req, res) => res.sendFile(path.join(siteRoot, 'index.html')));
app.use('/css', express.static(path.join(siteRoot, 'css')));
app.use('/js', express.static(path.join(siteRoot, 'js')));
app.get('/favicon.svg', (_req, res) => res.sendFile(path.join(siteRoot, 'favicon.svg')));

app.use((err, _req, res, next) => {
  if (err?.type === 'entity.parse.failed') {
    return res.status(400).json({ erro: 'JSON inválido.' });
  }
  if (err?.type === 'entity.too.large') {
    return res.status(413).json({ erro: 'Conteúdo enviado é muito grande.' });
  }
  next(err);
});
module.exports = app;
