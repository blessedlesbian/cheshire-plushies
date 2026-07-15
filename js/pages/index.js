/* ================================
   CHESHIRE'S PLUSHIES — index.js
   Carrega os depoimentos reais (API) e só então inicializa o Swiper.
================================ */

function criarSlideDepoimento(dep) {
  const estrelas = '⭐'.repeat(dep.nota);
  return `
    <div class="swiper-slide">
      <div class="depoimento-card">
        <div class="depoimento-topo">
          <img src="${dep.foto_url || 'img/favicon.png'}" alt="Foto de ${dep.nome_cliente}">
          <div class="depoimento-estrelas">${estrelas}</div>
        </div>
        <p>"${dep.comentario}"</p>
        <strong>${dep.nome_cliente}</strong>
      </div>
    </div>
  `;
}

async function carregarDepoimentos() {
  const $wrapper = $('#depoimentos-wrapper');
  try {
    const depoimentos = await CheshireAPI.listarDepoimentos();
    $wrapper.html(depoimentos.map(criarSlideDepoimento).join(''));
  } catch (err) {
    $wrapper.html('<p style="padding: 1rem;">Não foi possível carregar os depoimentos agora.</p>');
    console.error(err);
  } finally {
    if (typeof Swiper !== 'undefined') {
      new Swiper('.depoimentos-swiper', {
        loop: true,
        pagination: { el: '.swiper-pagination', clickable: true },
        navigation: { nextEl: '.swiper-button-next', prevEl: '.swiper-button-prev' },
      });
    }
  }
}

carregarDepoimentos();
