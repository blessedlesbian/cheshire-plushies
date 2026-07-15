''
$('.accordion-pergunta').on('click', function() {
  const item     = $(this).parent();
  const resposta = $(this).next('.accordion-resposta');
  const jaAberto = item.hasClass('ativo');

  /* Fecha todos os itens abertos */
  $('.accordion-item').removeClass('ativo');
  $('.accordion-resposta').css('max-height', '0');

  /* Se o item clicado não estava aberto, abre ele */
  if (!jaAberto) {
    item.addClass('ativo');
    resposta.css('max-height', resposta[0].scrollHeight + 'px');
  }
});