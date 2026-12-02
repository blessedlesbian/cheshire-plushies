import { useEffect } from 'react';
import { Link, Route, Routes, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar.jsx';
import Footer from './components/Footer.jsx';
import RotaProtegida from './components/RotaProtegida.jsx';
import Home from './pages/Home.jsx';
import Catalogo from './pages/Catalogo.jsx';
import Produto from './pages/Produto.jsx';
import Galeria from './pages/Galeria.jsx';
import Sobre from './pages/Sobre.jsx';
import Faq from './pages/Faq.jsx';
import Contato from './pages/Contato.jsx';
import Ranking from './pages/Ranking.jsx';
import Login from './pages/Login.jsx';
import Carrinho from './pages/Carrinho.jsx';
import Pedidos from './pages/Pedidos.jsx';
import Admin from './pages/Admin.jsx';

function RolarAoTopo() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return null;
}

function NaoEncontrado() {
  return (
    <main>
      <section className="auth">
        <div className="auth-card">
          <h1 className="section-titulo">404</h1>
          <p className="section-subtitulo">Página não encontrada. 🐾</p>
          <Link to="/" className="btn btn-primario auth-botao">Voltar para a Home</Link>
        </div>
      </section>
    </main>
  );
}

export default function App() {
  return (
    <>
      <RolarAoTopo />
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/catalogo" element={<Catalogo />} />
        <Route path="/produto/:id" element={<Produto />} />
        <Route path="/ranking" element={<Ranking />} />
        <Route path="/galeria" element={<Galeria />} />
        <Route path="/sobre" element={<Sobre />} />
        <Route path="/faq" element={<Faq />} />
        <Route path="/contato" element={<Contato />} />
        <Route path="/login" element={<Login />} />
        <Route path="/cadastro" element={<Login modo="cadastro" />} />
        <Route path="/carrinho" element={<RotaProtegida><Carrinho /></RotaProtegida>} />
        <Route path="/pedidos" element={<RotaProtegida><Pedidos /></RotaProtegida>} />
        <Route path="/admin" element={<RotaProtegida admin><Admin /></RotaProtegida>} />
        <Route path="*" element={<NaoEncontrado />} />
      </Routes>
      <Footer />
    </>
  );
}
