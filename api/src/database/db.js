const { DatabaseSync } = require('node:sqlite');
const fs = require('node:fs');
const path = require('node:path');

const databasePath = process.env.DB_PATH
  ? path.resolve(process.env.DB_PATH)
  : path.join(__dirname, '../../data/nexovagas.db');

if (databasePath !== ':memory:') {
  fs.mkdirSync(path.dirname(databasePath), { recursive: true });
}

const db = new DatabaseSync(databasePath);
db.exec('PRAGMA foreign_keys = ON;');
db.exec('PRAGMA journal_mode = WAL;');

db.exec(`
  CREATE TABLE IF NOT EXISTS empresas (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nome TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    senha_hash TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS vagas (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    titulo TEXT NOT NULL,
    empresa_id INTEGER NOT NULL,
    tipo TEXT NOT NULL CHECK(tipo IN ('remoto', 'hibrido', 'presencial')),
    tecnologias TEXT NOT NULL,
    salario TEXT,
    cep TEXT,
    cidade TEXT,
    estado TEXT,
    descricao TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (empresa_id) REFERENCES empresas(id)
  );
  CREATE INDEX IF NOT EXISTS idx_vagas_empresa ON vagas (empresa_id);
  CREATE INDEX IF NOT EXISTS idx_vagas_tipo ON vagas (tipo);
`);

module.exports = db;
