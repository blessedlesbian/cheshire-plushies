export const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:3000').replace(/\/$/, '');

const CHAVE_TOKEN = 'cheshire_token';

export const tokenSalvo = {
  ler: () => localStorage.getItem(CHAVE_TOKEN),
  salvar: (t) => localStorage.setItem(CHAVE_TOKEN, t),
  limpar: () => localStorage.removeItem(CHAVE_TOKEN),
};

export class ApiError extends Error {
  constructor(status, mensagem, detalhes) {
    super(mensagem);
    this.status = status;
    this.detalhes = detalhes || {};
  }
}

let aoExpirarSessao = () => {};
export const definirAoExpirarSessao = (fn) => { aoExpirarSessao = fn; };

export async function api(caminho, { metodo = 'GET', corpo, params } = {}) {
  const url = new URL(API_URL + caminho);
  if (params) {
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') url.searchParams.set(k, v);
    });
  }

  const token = tokenSalvo.ler();
  let resp;
  try {
    resp = await fetch(url, {
      method: metodo,
      headers: {
        ...(corpo ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: corpo ? JSON.stringify(corpo) : undefined,
    });
  } catch {
    throw new ApiError(0, 'Não foi possível conectar ao servidor. Tente novamente em instantes.');
  }

  if (resp.status === 204) return null;
  const dados = await resp.json().catch(() => null);

  if (!resp.ok) {
    if (resp.status === 401 && token) aoExpirarSessao();
    throw new ApiError(resp.status, dados?.erro || 'Erro inesperado.', dados?.detalhes);
  }
  return dados;
}
