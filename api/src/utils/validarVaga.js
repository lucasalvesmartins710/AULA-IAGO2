const limites = {
  titulo: 120,
  tecnologias: 250,
  salario: 100,
  cidade: 100,
  estado: 2,
  descricao: 2000
};

function validarVaga(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { erro: 'Envie um objeto JSON com os dados da vaga.' };
  }
  const campos = {};
  for (const [campo, max] of Object.entries(limites)) {
    let valor = body[campo];
    if (campo === 'tecnologias' && Array.isArray(valor)) {
      valor = valor.join(', ');
    }
    if (valor !== undefined && valor !== null && typeof valor !== 'string') {
      return { erro: `O campo ${campo} precisa ser texto.` };
    }
    campos[campo] = (valor || '').trim();
    if (campos[campo].length > max) {
      return { erro: `O campo ${campo} aceita no máximo ${max} caracteres.` };
    }
  }
  const tipo = typeof body.tipo === 'string' ? body.tipo.trim().toLowerCase() : '';
  if (!campos.titulo || !campos.tecnologias || !tipo) {
    return { erro: 'Título, modalidade e tecnologias são obrigatórios.' };
  }
  if (!['remoto', 'hibrido', 'presencial'].includes(tipo)) {
    return { erro: 'Modalidade inválida. Use remoto, hibrido ou presencial.' };
  }
  const cep = String(body.cep || '').replace(/\D/g, '');
  if (body.cep && (typeof body.cep !== 'string' || cep.length !== 8)) {
    return { erro: 'O CEP precisa ter 8 dígitos.' };
  }
  const estado = campos.estado.toUpperCase();
  if (estado && !/^[A-Z]{2}$/.test(estado)) {
    return { erro: 'O estado precisa ser uma UF com duas letras.' };
  }
  return {
    dados: {
      titulo: campos.titulo,
      tipo,
      tecnologias: campos.tecnologias,
      salario: campos.salario || null,
      cep: cep || null,
      cidade: campos.cidade || null,
      estado: estado || null,
      descricao: campos.descricao || null
    }
  };
}
module.exports = validarVaga;
