# Roteiro de testes da atividade

Inicie o sistema pela pasta `api` com `npm start`. Os exemplos podem ser executados no Thunder Client, Postman ou outro cliente HTTP.

## Testes de API

1. **Saúde da API:** `GET http://localhost:3001/api/health` deve retornar HTTP 200 e `status: "ok"`.
2. **Login válido:** `POST http://localhost:3001/api/auth/login`, usando e-mail `contato@technova.com` e senha `123456`, deve retornar HTTP 200 com o campo `token`.
3. **Login inválido:** repetir com senha incorreta deve retornar HTTP 401.
4. **Cadastro sem token:** `POST http://localhost:3001/api/vagas` deve retornar HTTP 401.
5. **Cadastro com token:** repetir o cadastro com cabeçalho `Authorization: Bearer TOKEN_RECEBIDO` deve retornar HTTP 201.
6. **Validação:** enviar uma modalidade inválida deve retornar HTTP 400.
7. **Consulta:** `GET http://localhost:3001/api/vagas` deve listar vagas sem exigir login.
8. **Busca e filtro:** `GET http://localhost:3001/api/vagas?q=React&tipo=remoto` deve retornar apenas vagas que correspondem aos parâmetros.
9. **Edição:** `PUT http://localhost:3001/api/vagas/ID` com token da empresa proprietária deve retornar HTTP 200.
10. **Exclusão:** `DELETE http://localhost:3001/api/vagas/ID` com token da empresa proprietária deve retornar HTTP 200.
11. **Controle de acesso:** tentar editar ou excluir uma vaga da TechNova usando o token da Atlas Digital deve retornar HTTP 404.
12. **Consulta de CEP:** `GET http://localhost:3001/api/cep/01310100` deve retornar dados de endereço quando o ViaCEP estiver acessível; formato inválido retorna HTTP 400.

### Exemplo de corpo de requisição

```json
{
  "titulo": "Estágio em Desenvolvimento Web",
  "tipo": "hibrido",
  "tecnologias": "HTML, CSS, JavaScript",
  "salario": "Bolsa a combinar",
  "cep": "38400100",
  "cidade": "Uberlândia",
  "estado": "MG",
  "descricao": "Apoio na criação de interfaces."
}
```

O token é obtido pelo login e não deve ser publicado em capturas de tela.

## Testes da interface

1. Abra `http://localhost:3001` e confirme que aparecem as vagas de exemplo.
2. Digite `React` na busca e confirme que a lista muda.
3. Selecione `Híbrido` e confira o filtro. Use **Limpar filtros**.
4. Clique em **Detalhes** e confirme que a descrição da vaga aparece em uma janela.
5. Entre com a empresa TechNova e marque **Mostrar apenas minhas vagas**.
6. Cadastre uma vaga, edite o título e depois exclua a vaga criada.
7. Digite um CEP válido no formulário, saia do campo e confira a tentativa de preenchimento de cidade e UF.
8. Clique em **Sair** e confirme que os botões de edição e exclusão desaparecem.
9. Verifique a interface no celular ou reduzindo a janela do navegador.

## Testes automatizados já incluídos

Execute na pasta `api`:

```bash
npm test
```

O arquivo `tests/api.test.js` automatiza os cenários centrais da API com um banco temporário para não modificar as vagas da apresentação.

Para um relatório com evidências visuais, tire capturas da **versão atual**, incluindo a tela inicial, filtro, login, publicação e exclusão. Não reutilize capturas da interface anterior como se fossem desta versão.
