/* ================================
   CHESHIRE'S PLUSHIES — sobre.js
================================ */

function criarCardEquipe(pessoa) {
  return `
    <div class="equipe-card" data-aos="fade-up">
      <div class="equipe-foto">
        <img src="${pessoa.foto_url}" alt="${pessoa.nome}">
      </div>
      <h3>${pessoa.nome}</h3>
      <span>${pessoa.cargo}</span>
      <p>${pessoa.bio || ''}</p>
    </div>
  `;
}

async function carregarEquipe() {
  const $grid = $('#equipe-grid');
  try {
    const equipe = await CheshireAPI.listarEquipe();
    $grid.html(equipe.map(criarCardEquipe).join(''));
    if (window.AOS) AOS.refreshHard();
  } catch (err) {
    $grid.html('<p>Não foi possível carregar a equipe agora.</p>');
    console.error(err);
  }
}

carregarEquipe();
