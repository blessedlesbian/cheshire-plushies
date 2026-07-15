/* ================================
   CHESHIRE'S PLUSHIES — carrinho.js
   Carrinho real, ligado à API e ao usuário logado.
================================ */

function formatarPreco(valor) {
  return 'R$ ' + Number(valor).toFixed(2).replace('.', ',');
}

function criarLinhaItem(item) {
  return `
    <div class="carrinho-item" id="item-${item.id}">
      <img src="${item.imagem_url}" alt="${item.nome}">
      <div class="item-info">
        <h3>${item.nome}</h3>
      </div>
      <div class="item-quantidade">
        <button class="btn-quantidade" data-acao="diminuir" data-item="${item.id}">−</button>
        <span class="quantidade" id="qtd-${item.id}">${item.quantidade}</span>
        <button class="btn-quantidade" data-acao="aumentar" data-item="${item.id}">+</button>
      </div>
      <div class="item-preco">
        <strong id="preco-${item.id}">${formatarPreco(item.preco * item.quantidade)}</strong>
      </div>
      <button class="item-remover" data-item="${item.id}">✕</button>
    </div>
  `;
}

function atualizarResumo(resumo) {
  $('#subtotal').text(formatarPreco(resumo.subtotal));
  $('#frete').text(resumo.frete === 0 && resumo.subtotal > 0 ? 'Grátis' : formatarPreco(resumo.frete));
  $('#total').text(formatarPreco(resumo.total));
}

async function carregarCarrinho() {
  const $itens = $('#carrinho-itens');
  const $vazio = $('#carrinho-vazio');

  try {
    const resumo = await CheshireAPI.verCarrinho();
    $('#carrinho-carregando').remove();

    if (resumo.itens.length === 0) {
      $itens.find('.carrinho-item').remove();
      $vazio.show();
    } else {
      $vazio.hide();
      $itens.find('.carrinho-item').remove();
      $vazio.before(resumo.itens.map(criarLinhaItem).join(''));
    }

    atualizarResumo(resumo);
  } catch (err) {
    $itens.html(`<p class="sem-resultados">Não foi possível carregar seu carrinho: ${err.message}</p>`);
  }
}

/* Precisa estar logado para ter carrinho */
if (!getUsuario()) {
  window.location.href = 'login.html';
} else {
  carregarCarrinho();
}

/* Aumentar/diminuir quantidade */
$('#carrinho-itens').on('click', '.btn-quantidade', async function () {
  const acao = $(this).data('acao');
  const itemId = $(this).data('item');
  const qtdAtual = parseInt($('#qtd-' + itemId).text());
  const novaQtd = acao === 'aumentar' ? qtdAtual + 1 : qtdAtual - 1;

  if (novaQtd < 1) return;

  try {
    const resumo = await CheshireAPI.atualizarItemCarrinho(itemId, novaQtd);
    carregarCarrinhoComResumo(resumo);
  } catch (err) {
    Swal.fire({ icon: 'error', title: 'Ops!', text: err.message });
  }
});

/* Remover item */
$('#carrinho-itens').on('click', '.item-remover', async function () {
  const itemId = $(this).data('item');
  try {
    const resumo = await CheshireAPI.removerItemCarrinho(itemId);
    carregarCarrinhoComResumo(resumo);
  } catch (err) {
    Swal.fire({ icon: 'error', title: 'Ops!', text: err.message });
  }
});

/* Redesenha a lista a partir de um resumo já carregado (evita nova chamada à API) */
function carregarCarrinhoComResumo(resumo) {
  const $itens = $('#carrinho-itens');
  const $vazio = $('#carrinho-vazio');

  $itens.find('.carrinho-item').remove();

  if (resumo.itens.length === 0) {
    $vazio.show();
  } else {
    $vazio.hide();
    $vazio.before(resumo.itens.map(criarLinhaItem).join(''));
  }

  atualizarResumo(resumo);
}

/* Finalizar compra */
$('.btn-finalizar').on('click', async function () {
  try {
    const pedido = await CheshireAPI.finalizarPedido();
    Swal.fire({
      icon: 'success',
      title: 'Pedido realizado! 🎉',
      text: `Pedido #${pedido.id} confirmado. Total: ${formatarPreco(pedido.total)}`,
      confirmButtonColor: '#7B2FBE',
    });
    carregarCarrinho();
  } catch (err) {
    Swal.fire({ icon: 'error', title: 'Não foi possível finalizar', text: err.message });
  }
});
