# NexoVagas

Portal de oportunidades em tecnologia desenvolvido para a atividade **Aula 10 — Tecnologias para Internet II**. A aplicação possui interface responsiva, API REST, autenticação de empresas por JWT, persistência em SQLite e consulta de CEP pelo ViaCEP.

**Aluno:** João Lucas Alves Martins Rocha  
**RA:** 5169550  
**Curso:** Sistemas de Informação — UNIUBE

> Este trabalho é uma adaptação e ampliação de uma base de estudo compartilhada: foram reformulados o visual e a navegação e acrescentados filtros, edição de vagas, validações, testes automatizados e organização da entrega.

## O que o projeto oferece

**Para visitantes:**

- Ver todas as vagas cadastradas sem fazer login.
- Pesquisar por cargo, empresa, cidade, tecnologia e descrição.
- Filtrar vagas por modalidade (remota, híbrida e presencial).
- Consultar detalhes, salário, localização e tecnologias.

**Para empresas autenticadas:**

- Entrar com e-mail e senha, recebendo um token JWT válido por 8 horas.
- Publicar novas oportunidades.
- Editar vagas cadastradas pela própria empresa.
- Excluir apenas vagas da própria empresa.
- Filtrar a página para mostrar somente os próprios anúncios.
- Preencher cidade e UF ao consultar um CEP válido, quando o ViaCEP estiver disponível.

## Tecnologias

| Parte | Tecnologia |
| --- | --- |
| Interface | HTML5, CSS3 e JavaScript |
| Servidor e API | Node.js e Express |
| Banco de dados | SQLite usando `node:sqlite` |
| Senhas | BCrypt |
| Autenticação | JSON Web Token (JWT) |
| Endereços | API pública ViaCEP |
| Testes | `node:test` e requisições HTTP |

**Requisitos:** Node.js 22.13 ou superior e npm. O projeto foi testado em Node.js 24.

## Como abrir no Visual Studio Code

1. Extraia o arquivo ZIP.
2. Abra o **Visual Studio Code**.
3. Vá em **Arquivo → Abrir Pasta** e selecione a pasta **`nexovagas`** (a pasta que contém `index.html`, `css`, `js` e `api`).
4. No menu superior, entre em **Terminal → Novo Terminal**.
5. No terminal, execute os comandos abaixo, **um de cada vez**.

### Windows usando PowerShell

```powershell
cd api
npm.cmd install
Copy-Item .env.example .env
npm.cmd run seed
npm.cmd start
```

Se o arquivo `.env` já existir, não precisa copiar novamente. Se o banco já tiver sido criado, você pode iniciar com apenas `cd api` e `npm.cmd start`.

### Windows usando Prompt de Comando

```bat
cd api
npm install
copy .env.example .env
npm run seed
npm start
```

### Linux ou macOS

```bash
cd api
npm install
cp .env.example .env
npm run seed
npm start
```

Quando o terminal mostrar `NexoVagas disponível em http://localhost:3001`, abra no navegador:

**http://localhost:3001**

**Importante:** não precisa instalar nem iniciar o **Live Server**. O comando `npm start` já abre o site e a API juntos. O terminal precisa continuar aberto enquanto você usa a aplicação.

Se o terminal disser que `npm` não existe, instale ou atualize o Node.js, feche e reabra o VS Code e tente novamente. No PowerShell, prefira `npm.cmd` caso apareça um aviso sobre a execução de scripts.

## Contas de demonstração

Após executar `npm run seed`:

| Empresa | E-mail | Senha de demonstração |
| --- | --- | --- |
| TechNova | `contato@technova.com` | `123456` |
| Atlas Digital | `vagas@atlasdigital.com` | `123456` |

O comando `seed` é seguro para repetir: ele só inclui as vagas de exemplo que ainda não existem. As senhas ficam armazenadas como hash BCrypt; não use essas credenciais em produção.

## Estrutura de pastas

```text
nexovagas/
├── index.html                  # Interface principal
├── css/style.css               # Tema, cartões e responsividade
├── js/script.js                # Busca, login, formulários e integração
├── favicon.svg                 # Marca da plataforma
├── api/
│   ├── .env.example            # Exemplo de configuração (segredo de teste)
│   ├── package.json            # Dependências e comandos
│   ├── package-lock.json       # Versões fixadas
│   ├── src/
│   │   ├── app.js              # Rotas e arquivos públicos
│   │   ├── server.js           # Inicialização do servidor
│   │   ├── database/db.js      # Banco de dados SQLite
│   │   ├── database/seed.js    # Empresas e vagas de exemplo
│   │   ├── middleware/         # Verificação do JWT
│   │   ├── routes/             # Autenticação, vagas e CEP
│   │   └── utils/              # Validação de dados de vagas
│   └── tests/api.test.js       # Testes automatizados
└── docs/
    └── TESTES.md               # Roteiro de testes manuais
```

O arquivo `api/.env`, o banco de dados e a pasta `node_modules` são criados ou instalados localmente e estão no `.gitignore`.

## Endpoints da API

| Método | Rota | Proteção | Resultado |
| --- | --- | --- | --- |
| GET | `/api/health` | Pública | Estado da API |
| POST | `/api/auth/login` | Pública | Autenticação de empresa |
| GET | `/api/vagas` | Pública | Lista de oportunidades |
| GET | `/api/vagas?q=react&tipo=remoto` | Pública | Lista filtrada |
| GET | `/api/vagas/:id` | Pública | Detalhes de uma vaga |
| GET | `/api/vagas/minhas` | JWT | Vagas da empresa logada |
| POST | `/api/vagas` | JWT | Cria uma vaga |
| PUT | `/api/vagas/:id` | JWT, proprietário | Atualiza uma vaga |
| DELETE | `/api/vagas/:id` | JWT, proprietário | Exclui uma vaga |
| GET | `/api/cep/:cep` | Pública | Busca cidade e UF pelo CEP |

Para criar uma vaga, envie o cabeçalho `Authorization: Bearer SEU_TOKEN` e um corpo JSON como:

```json
{
  "titulo": "Desenvolvedor Front-end",
  "tipo": "remoto",
  "tecnologias": "HTML, CSS, JavaScript",
  "salario": "R$ 4.000",
  "descricao": "Desenvolvimento de interfaces web"
}
```

## Testes automatizados

Com a pasta `api` aberta no terminal e após `npm install`, execute:

```powershell
npm.cmd test
```

Os testes verificam login, autorização, cadastro, consulta, filtro, edição, exclusão e acesso público. Eles usam um banco temporário separado do banco de demonstração.

Veja também o roteiro de testes manuais em [docs/TESTES.md](docs/TESTES.md).

## Como enviar ao GitHub

**Não envie** o arquivo `.env`, a pasta `node_modules` nem o banco `.db`. Eles já estão protegidos por `.gitignore`.

Na pasta raiz `nexovagas` (e **não** dentro de `api`), execute:

```bash
git init
git add .
git commit -m "Projeto NexoVagas - Aula 10"
git branch -M main
git remote add origin https://github.com/SEU_USUARIO/nexovagas.git
git push -u origin main
```

Crie antes um repositório vazio no GitHub e substitua `SEU_USUARIO` pelo nome da sua conta. Se já existir um repositório para a atividade, **não use `git init` nem adicione outro `origin` sem conferir a estrutura atual**.

O GitHub exibe o código, mas **não executa o back-end Node.js e o banco SQLite automaticamente**. Para apresentar o sistema funcionando, rode-o localmente com `npm start`.

## Cuidados e limitações

- O login é para empresas de demonstração; ainda não há cadastro público de empresas ou candidatura on-line.
- O CEP depende do ViaCEP e de conexão com a internet. Se a consulta falhar, a cidade e a UF podem ser digitadas manualmente.
- O arquivo `.env.example` contém somente uma chave ilustrativa para uso local. Antes de qualquer publicação em um servidor real, gere um segredo JWT forte e diferente.
- A base de dados local não deve ser publicada no GitHub. Use o comando `npm run seed` para gerar dados de exemplo.
- As evidências finais devem ser produzidas sobre **esta versão** da aplicação. Imagens antigas de outra interface não comprovam as alterações feitas aqui.
