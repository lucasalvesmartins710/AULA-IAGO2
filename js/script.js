/* NexoVagas: interface sem frameworks, conectada à API local. */
const API = '/api';
const TOKEN_KEY = 'nexovagas-token';
const COMPANY_KEY = 'nexovagas-empresa';
const $ = (id) => document.getElementById(id);

const elementos = {
  grid: $('jobs-grid'),
  busca: $('busca'),
  tipo: $('tipo-filtro'),
  contagem: $('resultado-contagem'),
  resumo: $('list-summary'),
  status: $('status-message'),
  minhas: $('only-mine'),
  apenasMinhas: $('only-mine-wrapper'),
  toast: $('toast'),
  login: $('login-modal'),
  vaga: $('job-modal'),
  detalhe: $('detail-modal')
};

let vagas = [];
let token = localStorage.getItem(TOKEN_KEY);
let empresa = null;
let edicaoId = null;
let toastTimeout;
let falhaConexao = false;

try {
  empresa = JSON.parse(localStorage.getItem(COMPANY_KEY) || 'null');
} catch {
  localStorage.removeItem(COMPANY_KEY);
}
if (!token || !empresa?.id) {
  token = null;
  empresa = null;
}

function textoSeguro(valor) {
  return String(valor ?? '').replace(/[&<>"']/g, (caractere) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  })[caractere]);
}

function normalizarTexto(valor) {
  return String(valor || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
}

function etiquetaTipo(tipo) {
  return ({ remoto: 'Remoto', hibrido: 'Híbrido', presencial: 'Presencial' })[tipo] || 'Não informado';
}

function listaTecnologias(valor) {
  return (Array.isArray(valor) ? valor : String(valor || '').split(','))
    .map((tecnologia) => String(tecnologia).trim()).filter(Boolean);
}

function localizacao(vaga) {
  return [vaga.cidade, vaga.estado].filter(Boolean).join(' / ') ||
    (vaga.tipo === 'remoto' ? 'Trabalho remoto' : 'Local não informado');
}

function dataFormatada(valor) {
  if (!valor) return 'Nova oportunidade';
  const data = new Date(String(valor).replace(' ', 'T') + 'Z');
  return Number.isNaN(data.getTime()) ? 'Oportunidade aberta' :
    data.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' });
}

function avisar(mensagem) {
  elementos.toast.textContent = mensagem;
  elementos.toast.classList.add('show');
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => elementos.toast.classList.remove('show'), 3600);
}

function abrir(dialogo) {
  if (!dialogo.open) dialogo.showModal();
}

function fechar(dialogo) {
  if (dialogo.open) dialogo.close();
}

document.querySelectorAll('[data-close]').forEach((botao) => {
  botao.addEventListener('click', () => fechar($(botao.dataset.close)));
});

[elementos.login, elementos.vaga, elementos.detalhe].forEach((dialogo) => {
  dialogo.addEventListener('click', (event) => {
    if (event.target === dialogo) fechar(dialogo);
  });
});

async function requisitar(rota, options = {}) {
  const { autenticada = false, ...fetchOptions } = options;
  const headers = { ...(fetchOptions.headers || {}) };
  if (autenticada && token) headers.Authorization = `Bearer ${token}`;
  let resposta;
  try {
    resposta = await fetch(`${API}${rota}`, { ...fetchOptions, headers });
  } catch {
    throw new Error('Não foi possível conectar ao servidor. Confira se o npm start está em execução.');
  }
  const dados = await resposta.json().catch(() => ({}));
  if (!resposta.ok) {
    if (autenticada && resposta.status === 401) {
      encerrarSessao(false);
      fechar(elementos.vaga);
      abrir(elementos.login);
      throw new Error('Sua sessão expirou. Entre novamente.');
    }
    throw new Error(dados.erro || `Erro na requisição (HTTP ${resposta.status}).`);
  }
  return dados;
}

function encerrarSessao(mostrarMensagem = true) {
  token = null;
  empresa = null;
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(COMPANY_KEY);
  elementos.minhas.checked = false;
  atualizarConta();
  if (mostrarMensagem) avisar('Você saiu da área da empresa.');
}

function atualizarConta() {
  const logada = Boolean(token && empresa);
  $('login-open').classList.toggle('hidden', logada);
  $('new-job-open').classList.toggle('hidden', !logada);
  $('account-area').classList.toggle('hidden', !logada);
  elementos.apenasMinhas.classList.toggle('hidden', !logada);
  $('account-name').textContent = logada ? empresa.nome : '';
  document.querySelector('.account-avatar').textContent = logada ? empresa.nome.charAt(0).toUpperCase() : 'E';
  renderizarVagas();
}

function vagasFiltradas() {
  const busca = normalizarTexto(elementos.busca.value.trim());
  const tipo = elementos.tipo.value;
  return vagas.filter((vaga) => {
    if (tipo && vaga.tipo !== tipo) return false;
    if (elementos.minhas.checked && Number(vaga.empresa_id) !== Number(empresa?.id)) return false;
    if (!busca) return true;
    const conteudo = [vaga.titulo, vaga.empresa, vaga.cidade, vaga.estado,
      vaga.tipo, vaga.descricao, ...listaTecnologias(vaga.tecnologias)].join(' ');
    return normalizarTexto(conteudo).includes(busca);
  });
}

function criarBotao(texto, classe, acao) {
  const botao = document.createElement('button');
  botao.type = 'button';
  botao.className = `text-action ${classe || ''}`;
  botao.textContent = texto;
  botao.addEventListener('click', acao);
  return botao;
}

function criarCard(vaga) {
  const card = document.createElement('article');
  card.className = 'job-card';
  const techs = listaTecnologias(vaga.tecnologias);
  const mark = (vaga.empresa || 'E').trim().charAt(0).toUpperCase();
  const podeGerenciar = empresa && Number(vaga.empresa_id) === Number(empresa.id);
  const tipo = ['remoto', 'hibrido', 'presencial'].includes(vaga.tipo) ? vaga.tipo : '';
  card.innerHTML = `
    <div class="job-card-top">
      <div class="company-mark">${textoSeguro(mark)}</div>
      <span class="job-badge ${tipo}">${textoSeguro(etiquetaTipo(vaga.tipo))}</span>
    </div>
    <div>
      <h3>${textoSeguro(vaga.titulo)}</h3>
      <p class="job-company">${textoSeguro(vaga.empresa)}</p>
    </div>
    <div class="job-meta"><span>⌖ ${textoSeguro(localizacao(vaga))}</span></div>
    <p class="job-salary">${textoSeguro(vaga.salario || 'Salário a combinar')}</p>
    <div class="tag-list">${techs.slice(0, 4).map((t) => `<span class="tag">${textoSeguro(t)}</span>`).join('')}</div>
    <div class="job-card-bottom">
      <span class="job-date">${textoSeguro(dataFormatada(vaga.created_at))}</span>
      <div class="card-actions"></div>
    </div>`;
  const acoes = card.querySelector('.card-actions');
  acoes.append(criarBotao('Detalhes ↗', '', () => exibirDetalhes(vaga)));
  if (podeGerenciar) {
    acoes.append(criarBotao('Editar', '', () => prepararVaga(vaga)));
    acoes.append(criarBotao('Excluir', 'delete', () => excluirVaga(vaga)));
  }
  return card;
}

function renderizarVagas() {
  const lista = vagasFiltradas();
  elementos.grid.replaceChildren();
  elementos.contagem.textContent = lista.length;
  elementos.resumo.textContent = `Mostrando ${lista.length} de ${vagas.length} ${vagas.length === 1 ? 'vaga disponível' : 'vagas disponíveis'}`;
  if (!lista.length) {
    const bloco = document.createElement('div');
    bloco.className = 'empty-state';
    const titulo = document.createElement('strong');
    titulo.textContent = falhaConexao ? 'Servidor indisponível' : 'Nenhuma vaga encontrada';
    const descricao = document.createElement('p');
    descricao.textContent = falhaConexao
      ? 'Inicie a API na pasta api com npm start e tente novamente.'
      : 'Tente outra palavra-chave ou escolha uma modalidade diferente.';
    const botao = document.createElement('button');
    botao.type = 'button';
    botao.className = 'button button-primary';
    botao.textContent = falhaConexao ? 'Tentar novamente' : 'Limpar filtros';
    botao.addEventListener('click', falhaConexao ? carregarVagas : limparFiltros);
    bloco.append(titulo, descricao, botao);
    elementos.grid.append(bloco);
    return;
  }
  const fragmento = document.createDocumentFragment();
  lista.forEach((vaga) => fragmento.append(criarCard(vaga)));
  elementos.grid.append(fragmento);
}

async function carregarVagas() {
  elementos.status.textContent = 'Atualizando oportunidades...';
  elementos.status.classList.remove('error');
  try {
    const resultado = await requisitar('/vagas');
    vagas = Array.isArray(resultado) ? resultado : [];
    falhaConexao = false;
    elementos.status.textContent = '';
  } catch (erro) {
    falhaConexao = true;
    vagas = [];
    elementos.status.textContent = erro.message;
    elementos.status.classList.add('error');
  }
  renderizarVagas();
}

function limparFiltros() {
  elementos.busca.value = '';
  elementos.tipo.value = '';
  elementos.minhas.checked = false;
  renderizarVagas();
}

function exibirDetalhes(vaga) {
  $('detail-title').textContent = vaga.titulo;
  $('detail-company').textContent = vaga.empresa || 'Empresa não informada';
  $('detail-description').textContent = vaga.descricao || 'A empresa ainda não informou a descrição desta oportunidade.';
  const infos = [etiquetaTipo(vaga.tipo), localizacao(vaga), vaga.salario || 'Salário a combinar'];
  const meta = $('detail-meta');
  meta.replaceChildren();
  infos.forEach((info) => {
    const span = document.createElement('span');
    span.textContent = info;
    meta.append(span);
  });
  const tech = $('detail-tech');
  tech.replaceChildren();
  listaTecnologias(vaga.tecnologias).forEach((nome) => {
    const span = document.createElement('span');
    span.className = 'tag';
    span.textContent = nome;
    tech.append(span);
  });
  abrir(elementos.detalhe);
}

function prepararVaga(vaga = null) {
  if (!token || !empresa) return abrir(elementos.login);
  edicaoId = vaga?.id ?? null;
  $('job-form').reset();
  $('job-error').textContent = '';
  $('cep-feedback').textContent = 'Ao informar o CEP, tentaremos preencher a cidade e a UF.';
  $('job-modal-title').textContent = edicaoId ? 'Editar oportunidade' : 'Publicar uma vaga';
  $('job-submit').textContent = edicaoId ? 'Salvar alterações' : 'Publicar vaga';
  if (vaga) {
    $('job-title').value = vaga.titulo || '';
    $('job-type').value = vaga.tipo || 'remoto';
    $('job-salary').value = vaga.salario || '';
    $('job-tech').value = listaTecnologias(vaga.tecnologias).join(', ');
    $('job-cep').value = vaga.cep || '';
    $('job-city').value = vaga.cidade || '';
    $('job-state').value = vaga.estado || '';
    $('job-description').value = vaga.descricao || '';
  }
  abrir(elementos.vaga);
}

async function excluirVaga(vaga) {
  if (!confirm(`Tem certeza de que deseja excluir a vaga "${vaga.titulo}"?`)) return;
  try {
    await requisitar(`/vagas/${vaga.id}`, { method: 'DELETE', autenticada: true });
    avisar('Vaga excluída com sucesso.');
    await carregarVagas();
  } catch (erro) {
    avisar(erro.message);
  }
}

// Eventos de navegação e filtros.
$('login-open').addEventListener('click', () => abrir(elementos.login));
$('new-job-open').addEventListener('click', () => prepararVaga());
$('logout').addEventListener('click', () => encerrarSessao());
$('limpar-filtros').addEventListener('click', limparFiltros);
elementos.busca.addEventListener('input', renderizarVagas);
elementos.tipo.addEventListener('change', renderizarVagas);
elementos.minhas.addEventListener('change', renderizarVagas);

// Login com e-mail e senha: a API devolve o JWT e os dados da empresa.
$('login-form').addEventListener('submit', async (evento) => {
  evento.preventDefault();
  const enviar = $('login-submit');
  $('login-error').textContent = '';
  enviar.disabled = true;
  enviar.textContent = 'Entrando...';
  try {
    const resposta = await requisitar('/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: $('login-email').value.trim(),
        senha: $('login-password').value
      })
    });
    token = resposta.token;
    empresa = resposta.empresa;
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(COMPANY_KEY, JSON.stringify(empresa));
    evento.target.reset();
    fechar(elementos.login);
    atualizarConta();
    avisar(`Bem-vindo(a), ${empresa.nome}!`);
  } catch (erro) {
    $('login-error').textContent = erro.message;
  } finally {
    enviar.disabled = false;
    enviar.textContent = 'Entrar na área da empresa';
  }
});

// Cadastro e edição usam o mesmo formulário, com POST ou PUT.
$('job-form').addEventListener('submit', async (evento) => {
  evento.preventDefault();
  const enviar = $('job-submit');
  const editando = Boolean(edicaoId);
  $('job-error').textContent = '';
  enviar.disabled = true;
  enviar.textContent = editando ? 'Salvando...' : 'Publicando...';
  const body = {
    titulo: $('job-title').value.trim(),
    tipo: $('job-type').value,
    tecnologias: $('job-tech').value.trim(),
    salario: $('job-salary').value.trim(),
    cep: $('job-cep').value.trim(),
    cidade: $('job-city').value.trim(),
    estado: $('job-state').value.trim().toUpperCase(),
    descricao: $('job-description').value.trim()
  };
  try {
    const rota = editando ? `/vagas/${edicaoId}` : '/vagas';
    await requisitar(rota, {
      method: editando ? 'PUT' : 'POST',
      autenticada: true,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });
    fechar(elementos.vaga);
    evento.target.reset();
    avisar(editando ? 'Vaga atualizada com sucesso.' : 'Vaga publicada com sucesso.');
    edicaoId = null;
    await carregarVagas();
  } catch (erro) {
    $('job-error').textContent = erro.message;
  } finally {
    enviar.disabled = false;
    enviar.textContent = edicaoId ? 'Salvar alterações' : 'Publicar vaga';
  }
});

// ViaCEP: consulta opcional; campos continuam editáveis caso o serviço falhe.
$('job-cep').addEventListener('input', (evento) => {
  const digitos = evento.target.value.replace(/\D/g, '').slice(0, 8);
  evento.target.value = digitos.length > 5 ? `${digitos.slice(0, 5)}-${digitos.slice(5)}` : digitos;
});
$('job-cep').addEventListener('blur', async () => {
  const cep = $('job-cep').value.replace(/\D/g, '');
  if (!cep) return;
  if (cep.length !== 8) {
    $('cep-feedback').textContent = 'O CEP deve conter 8 dígitos.';
    return;
  }
  $('cep-feedback').textContent = 'Consultando CEP...';
  try {
    const dados = await requisitar(`/cep/${cep}`);
    // Evita preencher um formulário que tenha sido fechado durante a consulta.
    if (!elementos.vaga.open || $('job-cep').value.replace(/\D/g, '') !== cep) return;
    $('job-city').value = dados.cidade || '';
    $('job-state').value = dados.estado || '';
    $('cep-feedback').textContent = 'Cidade e UF preenchidas automaticamente.';
  } catch {
    $('cep-feedback').textContent = 'Não conseguimos consultar o CEP. Preencha a cidade e a UF manualmente.';
  }
});

atualizarConta();
carregarVagas();
