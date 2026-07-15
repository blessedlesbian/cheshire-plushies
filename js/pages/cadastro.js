/* ================================
   CHESHIRE'S PLUSHIES — cadastro.js
================================ */

if (getUsuario()) {
  window.location.href = 'catalogo.html';
}

$('#form-cadastro').on('submit', async function (e) {
  e.preventDefault();

  const nome = $('#nome').val().trim();
  const email = $('#email').val().trim();
  const senha = $('#senha').val();
  const cidade = $('#cidade').val().trim();

  $('.campo-erro').text('');
  let valido = true;

  if (!nome) {
    $('#erro-nome').text('Nome é obrigatório.');
    valido = false;
  }
  if (!email) {
    $('#erro-email').text('E-mail é obrigatório.');
    valido = false;
  }
  if (!senha || senha.length < 6) {
    $('#erro-senha').text('A senha deve ter ao menos 6 caracteres.');
    valido = false;
  }
  if (!valido) return;

  try {
    const { usuario, token } = await CheshireAPI.registrar({ nome, email, senha, cidade });
    salvarSessao(usuario, token);
    Swal.fire({
      icon: 'success',
      title: 'Conta criada! 💜',
      text: `Bem-vindo(a), ${usuario.nome}!`,
      confirmButtonColor: '#7B2FBE',
    }).then(() => {
      window.location.href = 'catalogo.html';
    });
  } catch (err) {
    Swal.fire({
      icon: 'error',
      title: 'Não foi possível criar a conta',
      text: err.message,
      confirmButtonColor: '#7B2FBE',
    });
  }
});
