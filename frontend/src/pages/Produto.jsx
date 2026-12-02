import { useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import Swal from 'sweetalert2';
import { api } from '../api.js';
import { useApi } from '../hooks.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';
import { CATEGORIAS, DISPONIBILIDADES, formatarReal, nomeDe } from '../utils.js';
import { Carregando, Erro } from '../components/Estados.jsx';

export default function Produto() {
  const { id } = useParams();
  const { usuario } = useAuth();
  const { adicionar } = useCart();
  const navigate = useNavigate();
  const local = useLocation();
  const [quantidade, setQuantidade] = useState(1);
  const [enviando, setEnviando] = useState(false);

  const { dados: p, erro, carregando, recarregar } = useApi(() => api(`/api/produtos/${id}`), [id]);

  async function comprar() {
    if (!usuario) {
      navigate('/login', { state: { de: local.pathname } });
      return;
    }
    setEnviando(true);
    try {
      await adicionar(p.id, quantidade);
      const r = await Swal.fire({
        icon: 'success', title: 'Adicionado ao carrinho! 🛒', text: p.nome,
        showCancelButton: true, confirmButtonText: 'Ver carrinho', cancelButtonText: 'Continuar comprando',
        confirmButtonColor: '#7B2FBE',
      });
      if (r.isConfirmed) navigate('/carrinho');
    } catch (e) {
      Swal.fire({ icon: 'error', title: 'Ops!', text: e.message, confirmButtonColor: '#7B2FBE' });
    } finally {
      setEnviando(false);
    }
  }

  if (carregando) return <main><Carregando /></main>;
  if (erro) return <main><Erro mensagem={erro} aoTentarNovamente={recarregar} /></main>;

  const esgotado = p.disponibilidade === 'esgotado';
  return (
    <main>
      <section className="produto-detalhe">
        <div className="container">
          <Link to="/catalogo" className="voltar">← Voltar ao catálogo</Link>
          <div className="produto-grid">
            <div className="produto-foto"><img src={p.imagem} alt={p.nome} /></div>
            <div className="produto-dados">
              <span className="produto-categoria">{nomeDe(CATEGORIAS, p.categoria)}</span>
              <h1>{p.nome}</h1>
              <p className="produto-descricao">{p.descricao}</p>
              <p className="produto-preco">{formatarReal(p.preco)}</p>
              <p className={`produto-disp disp-${p.disponibilidade}`}>{nomeDe(DISPONIBILIDADES, p.disponibilidade)}</p>

              {!esgotado && (
                <div className="produto-acoes">
                  <div className="item-quantidade">
                    <button className="btn-quantidade" onClick={() => setQuantidade((q) => Math.max(1, q - 1))} aria-label="Diminuir">−</button>
                    <span className="quantidade">{quantidade}</span>
                    <button className="btn-quantidade" onClick={() => setQuantidade((q) => Math.min(10, q + 1))} aria-label="Aumentar">+</button>
                  </div>
                  <button className="btn btn-primario" onClick={comprar} disabled={enviando}>
                    {p.disponibilidade === 'pre-venda' ? 'Reservar em pré-venda' : 'Adicionar ao carrinho'}
                  </button>
                </div>
              )}
              {!usuario && !esgotado && <p className="produto-aviso">Você precisa entrar na sua conta para comprar.</p>}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
