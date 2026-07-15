/* ================================
   CHESHIRE'S PLUSHIES — catalogo.js
   Busca os produtos na API e desenha os cards dinamicamente.
================================ */

const BADGE_CLASSE = {
  Raro: "badge-rosa",
  Esgotado: "badge-rosa",
  Exclusivo: "badge-dourado",
};

function formatarPreco(valor) {
  return "R$ " + Number(valor).toFixed(2).replace(".", ",");
}

function criarCardProduto(produto) {
  const classeBadge = BADGE_CLASSE[produto.badge] || "";
  const semEstoque = produto.disponibilidade === "esgotado";

  return `
    <div class="card-produto" data-aos="fade-up"
         data-categoria="${produto.categoria_slug || ""}"
         data-disponibilidade="${produto.disponibilidade}"
         data-preco="${produto.preco}">
      <div class="card-imagem">
        <img src="${produto.imagem_url}" alt="${produto.nome}">
        ${produto.badge ? `<span class="card-badge ${classeBadge}">${produto.badge}</span>` : ""}
      </div>
      <div class="card-info">
        <h3>${produto.nome}</h3>
        <p>${produto.descricao || ""}</p>
        <div class="card-rodape">
          <strong>${formatarPreco(produto.preco)}</strong>
          <button class="btn btn-primario btn-adicionar"
                  data-id="${produto.id}"
                  data-nome="${produto.nome}"
                  ${semEstoque ? "disabled" : ""}>
            ${semEstoque ? "Esgotado" : "+ Carrinho"}
          </button>
        </div>
      </div>
    </div>
  `;
}

function faixaPrecoSelecionada() {
  return $("#filtro-preco").val();
}

async function carregarProdutos() {
  const $grid = $("#produtos-grid");
  const $semResultados = $("#sem-resultados");

  const params = {
    categoria: $("#filtro-categoria").val(),
    disponibilidade: $("#filtro-disponibilidade").val(),
    preco: faixaPrecoSelecionada(),
    busca: $("#busca").val(),
  };

  try {
    const produtos = await CheshireAPI.listarProdutos(params);

    if (produtos.length === 0) {
      $grid.empty();
      $semResultados.show();
      return;
    }

    $semResultados.hide();
    $grid.html(produtos.map(criarCardProduto).join(""));

    if (window.AOS) AOS.refreshHard();
  } catch (err) {
    $grid.html(`<p class="sem-resultados">Não foi possível carregar as pelúcias agora. Verifique se o backend está rodando.</p>`);
    console.error(err);
  }
}

/* Escuta mudanças nos filtros (com um pequeno debounce na busca) */
$("#filtro-categoria, #filtro-preco, #filtro-disponibilidade").on("change", carregarProdutos);

let debounceBusca;
$("#busca").on("input", function () {
  clearTimeout(debounceBusca);
  debounceBusca = setTimeout(carregarProdutos, 300);
});

/* Adicionar ao carrinho (delegado, porque os cards são criados dinamicamente) */
$("#produtos-grid").on("click", ".btn-adicionar", async function () {
  const produtoId = $(this).data("id");
  const nome = $(this).data("nome");

  if (!getUsuario()) {
    Swal.fire({
      icon: "info",
      title: "Faça login primeiro",
      text: "Você precisa estar logado para adicionar itens ao carrinho.",
      confirmButtonColor: "#7B2FBE",
      confirmButtonText: "Ir para o login",
    }).then((result) => {
      if (result.isConfirmed) window.location.href = "login.html";
    });
    return;
  }

  try {
    await CheshireAPI.adicionarAoCarrinho(produtoId, 1);
    Swal.fire({
      icon: "success",
      title: "Adicionado ao carrinho! 🛒",
      text: nome + " foi adicionado ao seu carrinho.",
      confirmButtonColor: "#7B2FBE",
      confirmButtonText: "Continuar comprando",
      showDenyButton: true,
      denyButtonText: "Ver carrinho",
      denyButtonColor: "#FF6B9D",
    }).then((result) => {
      if (result.isDenied) window.location.href = "carrinho.html";
    });
  } catch (err) {
    Swal.fire({ icon: "error", title: "Ops!", text: err.message });
  }
});

/* Carrega os produtos assim que a página abre */
carregarProdutos();
