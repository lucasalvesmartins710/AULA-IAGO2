require('dotenv').config({ path: require('node:path').join(__dirname, '../../.env') });
const bcrypt = require('bcryptjs');
const db = require('./db');

const empresas = [
  { nome: 'TechNova', email: 'contato@technova.com' },
  { nome: 'Atlas Digital', email: 'vagas@atlasdigital.com' }
];

const hash = bcrypt.hashSync('123456', 10);
for (const item of empresas) {
  db.prepare('INSERT OR IGNORE INTO empresas (nome, email, senha_hash) VALUES (?, ?, ?)')
    .run(item.nome, item.email, hash);
}

const exemplos = [
  ['TechNova', 'Desenvolvedor Front-end Júnior', 'remoto', 'React, JavaScript, CSS', 'R$ 3.500 a R$ 5.000', null, null, 'Criar interfaces responsivas, cuidar da experiência do usuário e integrar aplicações com APIs.'],
  ['TechNova', 'Estágio em QA e Testes', 'hibrido', 'Testes, Postman, Git', 'Bolsa a combinar', 'Uberlândia', 'MG', 'Apoiar a equipe na elaboração de cenários de testes e na validação de novas funcionalidades.'],
  ['TechNova', 'Analista de Dados Júnior', 'presencial', 'SQL, Power BI, Excel', 'A combinar', 'Uberlândia', 'MG', 'Construir relatórios e transformar dados em informações úteis para os times.'],
  ['Atlas Digital', 'Desenvolvedor Node.js', 'remoto', 'Node.js, Express, APIs REST', 'R$ 5.000 a R$ 7.000', null, null, 'Desenvolver APIs, escrever testes e colaborar em revisões de código.'],
  ['Atlas Digital', 'Designer de Produto UI/UX', 'hibrido', 'Figma, Prototipação, Design System', 'A combinar', 'Belo Horizonte', 'MG', 'Desenhar fluxos e protótipos para produtos digitais acessíveis.'],
  ['Atlas Digital', 'Suporte Técnico Nível 1', 'presencial', 'Windows, Redes, Atendimento', 'R$ 2.200 a R$ 3.000', 'Uberlândia', 'MG', 'Acompanhar chamados e ajudar usuários com demandas de hardware e software.']
];

const buscarEmpresa = db.prepare('SELECT id FROM empresas WHERE nome = ?');
const existe = db.prepare('SELECT id FROM vagas WHERE empresa_id = ? AND titulo = ?');
const inserir = db.prepare(`INSERT INTO vagas
  (empresa_id, titulo, tipo, tecnologias, salario, cidade, estado, descricao)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?)`);

let inseridas = 0;
for (const [nome, titulo, tipo, techs, salario, cidade, estado, descricao] of exemplos) {
  const empresaId = buscarEmpresa.get(nome).id;
  if (!existe.get(empresaId, titulo)) {
    inserir.run(empresaId, titulo, tipo, techs, salario, cidade, estado, descricao);
    inseridas += 1;
  }
}
console.log(`Base preparada. ${inseridas} vagas de exemplo adicionadas.`);
db.close();
