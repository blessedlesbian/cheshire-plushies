/* ================================
   CHESHIRE'S PLUSHIES — login.js
================================ */

/* Se já estiver logado, manda direto pro catálogo */
if (getUsuario()) {
  window.location.href = 'catalogo.html';
}

$('#form-login').on('submit', async function (e) {
  e.preventDefault();

  const email = $('#email').val().trim();
  const senha = $('#senha').val();

  $('.campo-erro').text('');

  if (!email) {
    $('#erro-email').text('E-mail é obrigatório.');
    return;
  }
  if (!senha) {
    $('#erro-senha').text('Senha é obrigatória.');
    return;
  }

  try {
    const { usuario, token } = await CheshireAPI.login({ email, senha });
    salvarSessao(usuario, token);
    window.location.href = 'catalogo.html';
  } catch (err) {
    Swal.fire({
      icon: 'error',
      title: 'Não foi possível entrar',
      text: err.message,
      confirmButtonColor: '#7B2FBE',
    });
  }
});
