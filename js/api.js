/* ================================
   CHESHIRE'S PLUSHIES — api.js
   Ponto único de comunicação com o backend.
================================ */

const API_URL = "http://localhost:4000/api";

function getToken() {
  return localStorage.getItem("cheshire_token");
}

function getUsuario() {
  const raw = localStorage.getItem("cheshire_usuario");
  return raw ? JSON.parse(raw) : null;
}

function salvarSessao(usuario, token) {
  localStorage.setItem("cheshire_token", token);
  localStorage.setItem("cheshire_usuario", JSON.stringify(usuario));
}

function limparSessao() {
  localStorage.removeItem("cheshire_token");
  localStorage.removeItem("cheshire_usuario");
}

async function apiRequest(path, { method = "GET", body, auth = false } = {}) {
  const headers = { "Content-Type": "application/json" };
  if (auth) {
    const token = getToken();
    if (token) headers.Authorization = "Bearer " + token;
  }

  const response = await fetch(API_URL + path, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  const isJson = (response.headers.get("content-type") || "").includes("application/json");
  const data = isJson ? await response.json() : null;

  if (!response.ok) {
    throw new Error((data && data.error) || "Ocorreu um erro na requisição.");
  }
  return data;
}

const CheshireAPI = {
  // auth
  registrar: (payload) => apiRequest("/auth/registrar", { method: "POST", body: payload }),
  login: (payload) => apiRequest("/auth/login", { method: "POST", body: payload }),

  // catálogo
  listarProdutos: (params = {}) => {
    const query = new URLSearchParams(
      Object.fromEntries(Object.entries(params).filter(([, v]) => v))
    ).toString();
    return apiRequest("/produtos" + (query ? "?" + query : ""));
  },
  buscarProduto: (id) => apiRequest("/produtos/" + id),

  // conteúdo institucional
  listarDepoimentos: () => apiRequest("/depoimentos"),
  listarEquipe: () => apiRequest("/equipe"),

  // contato
  enviarContato: (payload) => apiRequest("/contato", { method: "POST", body: payload }),

  // carrinho (autenticado)
  verCarrinho: () => apiRequest("/carrinho", { auth: true }),
  adicionarAoCarrinho: (produto_id, quantidade = 1) =>
    apiRequest("/carrinho", { method: "POST", body: { produto_id, quantidade }, auth: true }),
  atualizarItemCarrinho: (itemId, quantidade) =>
    apiRequest(`/carrinho/${itemId}`, { method: "PUT", body: { quantidade }, auth: true }),
  removerItemCarrinho: (itemId) =>
    apiRequest(`/carrinho/${itemId}`, { method: "DELETE", auth: true }),

  // pedidos (autenticado)
  finalizarPedido: (endereco_entrega) =>
    apiRequest("/pedidos", { method: "POST", body: { endereco_entrega }, auth: true }),
};
