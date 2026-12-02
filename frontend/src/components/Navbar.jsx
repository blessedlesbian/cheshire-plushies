import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';

export default function Navbar() {
  const [aberto, setAberto] = useState(false);
  const { usuario, sair, ehAdmin } = useAuth();
  const { quantidadeTotal } = useCart();
  const navigate = useNavigate();
  const fechar = () => setAberto(false);

  const link = (to, texto) => (
    <li><NavLink to={to} end={to === '/'} onClick={fechar} className={({ isActive }) => (isActive ? 'ativo' : '')}>{texto}</NavLink></li>
  );

  return (
    <nav>
      <Link to="/" className="logo" onClick={fechar}>Cheshire's <span>Plushies</span></Link>

      <button className="hamburger" aria-label="Abrir menu" onClick={() => setAberto((a) => !a)}>
        <span></span><span></span><span></span>
      </button>

      <ul className={aberto ? 'aberto' : ''}>
        {link('/', 'Home')}
        {link('/catalogo', 'Catálogo')}
        {link('/ranking', 'Ranking')}
        {link('/galeria', 'Galeria')}
        {link('/sobre', 'Sobre')}
        {link('/faq', 'FAQ')}
        {link('/contato', 'Contato')}
        {link('/carrinho', <>🛒 Carrinho{quantidadeTotal > 0 && <span className="nav-contador">{quantidadeTotal}</span>}</>)}
        {usuario ? (
          <>
            {link('/pedidos', 'Pedidos')}
            {ehAdmin && link('/admin', 'Admin')}
            <li className="nav-usuario">
              <span>Olá, {usuario.nome.split(' ')[0]}</span>
              <button className="nav-sair" onClick={() => { fechar(); sair(); navigate('/'); }}>Sair</button>
            </li>
          </>
        ) : (
          <li><Link to="/login" className="btn btn-primario nav-entrar" onClick={fechar}>Entrar</Link></li>
        )}
      </ul>
    </nav>
  );
}
