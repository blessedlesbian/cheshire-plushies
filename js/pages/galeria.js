/* ================================
   CHESHIRE'S PLUSHIES — galeria.js
================================ */

const imagens = [];
let imagemAtual = 0;

/* Coleta todas as imagens da galeria */
$('.galeria-item').each(function(index) {
  const src     = $(this).find('img').attr('src');
  const legenda = $(this).find('.galeria-overlay span').text();
  imagens.push({ src, legenda });
});

/* Abre o lightbox ao clicar em um item */
$('.galeria-item').on('click', function() {
  imagemAtual = $(this).index();
  abrirLightbox(imagemAtual);
});

function abrirLightbox(index) {
  $('#lightbox-img').attr('src', imagens[index].src);
  $('#lightbox-img').attr('alt', imagens[index].legenda);
  $('#lightbox-legenda').text(imagens[index].legenda);
  $('#lightbox').addClass('ativo');
  $('#lightbox-overlay').addClass('ativo');
  $('body').css('overflow', 'hidden');
}

function fecharLightbox() {
  $('#lightbox').removeClass('ativo');
  $('#lightbox-overlay').removeClass('ativo');
  $('body').css('overflow', '');
}

/* Botões de navegação */
$('#lightbox-next').on('click', function() {
  imagemAtual = (imagemAtual + 1) % imagens.length;
  abrirLightbox(imagemAtual);
});

$('#lightbox-prev').on('click', function() {
  imagemAtual = (imagemAtual - 1 + imagens.length) % imagens.length;
  abrirLightbox(imagemAtual);
});

/* Fecha ao clicar no X ou no overlay */
$('#lightbox-fechar, #lightbox-overlay').on('click', fecharLightbox);

/* Fecha ao pressionar ESC e navega com as setas do teclado */
$(document).on('keydown', function(e) {
  if (e.key === 'Escape')    fecharLightbox();
  if (e.key === 'ArrowRight') {
    imagemAtual = (imagemAtual + 1) % imagens.length;
    abrirLightbox(imagemAtual);
  }
  if (e.key === 'ArrowLeft') {
    imagemAtual = (imagemAtual - 1 + imagens.length) % imagens.length;
    abrirLightbox(imagemAtual);
  }
});