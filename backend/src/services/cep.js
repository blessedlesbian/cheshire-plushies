import { ErroHttp } from '../errors.js';

export function normalizarCep(cep) {
  return String(cep ?? '').replace(/\D/g, '');
}

export async function consultarCep(cepBruto) {
  const cep = normalizarCep(cepBruto);
  if (cep.length !== 8) throw new ErroHttp(400, 'CEP deve ter 8 dígitos.');

  let dados;
  try {
    const resp = await fetch(`https://viacep.com.br/ws/${cep}/json/`, { signal: AbortSignal.timeout(5000) });
    if (resp.status === 400) throw new ErroHttp(400, 'CEP inválido.');
    if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
    dados = await resp.json();
  } catch (erro) {
    if (erro instanceof ErroHttp) throw erro;
    console.warn(`[cep] ViaCEP indisponível: ${erro.message}`);
    return null;
  }

  if (dados.erro) throw new ErroHttp(404, 'CEP não encontrado.');
  return {
    cep,
    logradouro: dados.logradouro || '',
    bairro: dados.bairro || '',
    cidade: dados.localidade || '',
    uf: dados.uf || '',
  };
}

export function formatarEndereco(e) {
  if (!e) return null;
  const rua = [e.logradouro, e.bairro].filter(Boolean).join(', ');
  return [rua, `${e.cidade}/${e.uf}`].filter(Boolean).join(' - ');
}
