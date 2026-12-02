import { useEffect, useState } from 'react';
import { api } from '../api.js';
import { useApi } from '../hooks.js';
import { CATEGORIAS, DISPONIBILIDADES } from '../utils.js';
import ProductCard from '../components/ProductCard.jsx';
import { Carregando, Erro } from '../components/Estados.jsx';

export default function Catalogo() {
  const [filtros, setFiltros] = useState({ categoria: '', preco: '', disponibilidade: '' });
  const [busca, setBusca] = useState('');
  const [buscaAplicada, setBuscaAplicada] = useState('');

  useEffect(() => {
    const t = setTimeout(() => setBuscaAplicada(busca.trim()), 300);
    return () => clearTimeout(t);
  }, [busca]);

  const { dados: produtos, erro, carregando, recarregar } = useApi(
    () => api('/api/produtos', { params: { ...filtros, busca: buscaAplicada } }),
    [filtros.categoria, filtros.preco, filtros.disponibilidade, buscaAplicada]
  );

  const mudar = (campo) => (e) => setFiltros((f) => ({ ...f, [campo]: e.target.value }));

  return (
    <main>
      <section className="catalogo-filtros">
        <div className="container">
          <h1 className="section-titulo">Catálogo</h1>
          <div className="filtros-area">
            <div className="filtros-selects">
              <select className="filtro-select" value={filtros.categoria} onChange={mudar('categoria')} aria-label="Categoria">
                <option value="">Categoria ▾</option>
                {CATEGORIAS.map((c) => <option key={c.valor} value={c.valor}>{c.nome}</option>)}
              </select>
              <select className="filtro-select" value={filtros.preco} onChange={mudar('preco')} aria-label="Preço">
                <option value="">Preço ▾</option>
                <option value="ate150">Até R$ 150</option>
                <option value="150a250">R$ 150 a R$ 250</option>
                <option value="acima250">Acima de R$ 250</option>
              </select>
              <select className="filtro-select" value={filtros.disponibilidade} onChange={mudar('disponibilidade')} aria-label="Disponibilidade">
                <option value="">Disponibilidade ▾</option>
                {DISPONIBILIDADES.map((d) => <option key={d.valor} value={d.valor}>{d.nome}</option>)}
              </select>
            </div>
            <input type="search" className="filtro-busca" placeholder="Buscar..." value={busca} onChange={(e) => setBusca(e.target.value)} />
          </div>
        </div>
      </section>

      <section className="catalogo-grid">
        <div className="container">
          {carregando && !produtos && <Carregando />}
          {erro && <Erro mensagem={erro} aoTentarNovamente={recarregar} />}
          {produtos && (
            <>
              <div className="produtos-grid">
                {produtos.map((p) => <ProductCard key={p.id} produto={p} />)}
              </div>
              {produtos.length === 0 && <p className="sem-resultados">Nenhuma pelúcia encontrada com esses filtros. 🐾</p>}
            </>
          )}
        </div>
      </section>
    </main>
  );
}
