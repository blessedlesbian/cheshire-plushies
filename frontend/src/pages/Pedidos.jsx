import { Link } from 'react-router-dom';
import { api } from '../api.js';
import { useApi } from '../hooks.js';
import { formatarData, formatarReal } from '../utils.js';
import { Carregando, Erro } from '../components/Estados.jsx';

export default function Pedidos() {
  const { dados: pedidos, erro, carregando, recarregar } = useApi(() => api('/api/pedidos'), []);

  return (
    <main>
      <section className="pedidos">
        <div className="container">
          <h1 className="section-titulo">Meus Pedidos</h1>
          {carregando && <Carregando />}
          {erro && <Erro mensagem={erro} aoTentarNovamente={recarregar} />}
          {pedidos?.length === 0 && (
            <div className="carrinho-vazio">
              <p>Você ainda não fez nenhum pedido.</p>
              <Link to="/catalogo" className="btn btn-primario">Ver Catálogo</Link>
            </div>
          )}
          {pedidos?.map((p) => (
            <article className="pedido-card" key={p.id}>
              <header>
                <strong>Pedido #{p.id}</strong>
                <span>{formatarData(p.criado_em)}</span>
              </header>
              <ul>
                {p.itens.map((i, idx) => (
                  <li key={idx}><span>{i.quantidade}× {i.nome}</span><span>{formatarReal(i.preco * i.quantidade)}</span></li>
                ))}
              </ul>
              <footer>
                <span>Frete: {p.frete === 0 ? 'Grátis' : formatarReal(p.frete)}</span>
                {p.endereco && <span>📍 {p.endereco}</span>}
                <strong>Total: {formatarReal(p.total)}</strong>
              </footer>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
