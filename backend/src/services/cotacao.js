import { config } from '../config.js';

const TTL_MS = 5 * 60 * 1000;
const VALOR_APROXIMADO = 5.5;
let cache = null;

async function buscarJson(url) {
  const resp = await fetch(url, { signal: AbortSignal.timeout(5000) });
  if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
  return resp.json();
}

async function daAwesomeApi() {
  const token = config.awesomeApiToken ? `?token=${encodeURIComponent(config.awesomeApiToken)}` : '';
  const dados = await buscarJson(`https://economia.awesomeapi.com.br/json/last/USD-BRL${token}`);
  const par = dados.USDBRL;
  const valor = parseFloat(par?.bid);
  if (!Number.isFinite(valor)) throw new Error('Resposta inesperada da AwesomeAPI');
  const data = par.create_date ? new Date(par.create_date.replace(' ', 'T') + '-03:00') : new Date();
  const atualizadoEm = Number.isNaN(data.getTime()) ? new Date().toISOString() : data.toISOString();
  return { valor, atualizadoEm, fonte: 'AwesomeAPI' };
}

async function daOpenEr() {
  const dados = await buscarJson('https://open.er-api.com/v6/latest/USD');
  const valor = Number(dados?.rates?.BRL);
  if (!Number.isFinite(valor)) throw new Error('Resposta inesperada da Open ER-API');
  return { valor, atualizadoEm: new Date().toISOString(), fonte: 'Open ER-API' };
}

export function limparCacheCotacao() {
  cache = null;
}

export async function obterCotacao() {
  if (cache && Date.now() - cache.buscadoEm < TTL_MS) {
    return { par: 'USD-BRL', valor: cache.valor, atualizadoEm: cache.atualizadoEm, fonte: cache.fonte, fallback: false };
  }

  for (const buscar of [daAwesomeApi, daOpenEr]) {
    try {
      const r = await buscar();
      cache = { ...r, buscadoEm: Date.now() };
      return { par: 'USD-BRL', ...r, fallback: false };
    } catch (erro) {
      console.warn(`[cotacao] ${buscar.name} falhou: ${erro.message}`);
    }
  }

  if (cache) {
    return { par: 'USD-BRL', valor: cache.valor, atualizadoEm: cache.atualizadoEm, fonte: `${cache.fonte} (cache)`, fallback: true };
  }
  return { par: 'USD-BRL', valor: VALOR_APROXIMADO, atualizadoEm: null, fonte: 'valor aproximado', fallback: true };
}
