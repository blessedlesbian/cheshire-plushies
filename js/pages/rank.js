/* ================================
   CHESHIRE'S PLUSHIES — rank.js
================================ */

const MEDALHA = ['🥇', '🥈', '🥉'];
const CLASSE_LINHA = ['linha-ouro', 'linha-prata', 'linha-bronze'];

function criarLinhaRanking(produto, posicao) {
  const medalha = MEDALHA[posicao] || (posicao + 1);
  const classe = CLASSE_LINHA[posicao] || '';

  return `
    <tr class="${classe}">
      <td class="posicao">${medalha}</td>
      <td><img src="${produto.imagem_url}" alt="${produto.nome}"></td>
      <td>
        <strong>${produto.nome}</strong>
        <span>${produto.descricao || ''}</span>
      </td>
      <td>${produto.ano_lancamento || '—'}</td>
      <td>
        ${produto.valor_mercado_usd ? `<span class="valor-dolar">$ ${Number(produto.valor_mercado_usd).toFixed(2)}</span>` : ''}
        ${produto.valor_mercado_brl ? `<span class="valor-real">R$ ${Number(produto.valor_mercado_brl).toFixed(2)}</span>` : ''}
        <span class="valor-info">Mercado secundário</span>
      </td>
    </tr>
  `;
}

async function carregarRanking() {
  const $corpo = $('#ranking-corpo');
  try {
    const produtos = await CheshireAPI.listarProdutos({ ordenar: 'rank' });
    const ranqueados = produtos.filter((p) => p.posicao_rank !== null);
    $corpo.html(ranqueados.map(criarLinhaRanking).join(''));
  } catch (err) {
    $corpo.html('<tr><td colspan="5">Não foi possível carregar o ranking agora.</td></tr>');
    console.error(err);
  }
}

carregarRanking();
