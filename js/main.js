/* --- Menu Hamburguer --- */
const hamburger = document.querySelector('.hamburger');
const navMenu = document.querySelector('nav ul');

hamburger.addEventListener('click', function() {
  navMenu.classList.toggle('aberto');
});

/* Fecha o menu ao clicar em um link */
const navLinks = document.querySelectorAll('nav ul li a');

navLinks.forEach(function(link) {
  link.addEventListener('click', function() {
    navMenu.classList.remove('aberto');
  });
});

/* --- Inicialização do AOS --- */
AOS.init({
  duration: 800,
  once: true
});

/* --- Estado de login no menu (todas as páginas) --- */
(function atualizarMenuConta() {
  let $item = document.getElementById('nav-conta');
  if (!$item) {
    $item = document.createElement('li');
    $item.id = 'nav-conta';
    navMenu.appendChild($item);
  }

  const usuarioRaw = localStorage.getItem('cheshire_usuario');
  const usuario = usuarioRaw ? JSON.parse(usuarioRaw) : null;

  if (usuario) {
    const primeiroNome = usuario.nome.split(' ')[0];
    $item.innerHTML = `<a href="#" id="link-sair">Sair (${primeiroNome})</a>`;
    document.getElementById('link-sair').addEventListener('click', function (e) {
      e.preventDefault();
      localStorage.removeItem('cheshire_token');
      localStorage.removeItem('cheshire_usuario');
      window.location.href = 'index.html';
    });
  } else {
    $item.innerHTML = `<a href="login.html">Entrar</a>`;
  }
})();

/* A inicialização do Swiper de depoimentos agora fica em js/pages/index.js,
   porque os slides só existem depois que os depoimentos chegam da API. */