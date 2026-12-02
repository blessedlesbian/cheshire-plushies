import { useCallback, useEffect, useState } from 'react';
import { api } from '../api.js';
import { useApi } from '../hooks.js';
import { Carregando, Erro } from '../components/Estados.jsx';

export default function Galeria() {
  const { dados: produtos, erro, carregando, recarregar } = useApi(() => api('/api/produtos'), []);
  const [indice, setIndice] = useState(null);
  const total = produtos?.length ?? 0;

  const proximo = useCallback(() => setIndice((i) => (i + 1) % total), [total]);
  const anterior = useCallback(() => setIndice((i) => (i - 1 + total) % total), [total]);
  const fechar = useCallback(() => setIndice(null), []);

  useEffect(() => {
    if (indice === null) return;
    const tecla = (e) => {
      if (e.key === 'Escape') fechar();
      if (e.key === 'ArrowRight') proximo();
      if (e.key === 'ArrowLeft') anterior();
    };
    document.addEventListener('keydown', tecla);
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', tecla); document.body.style.overflow = ''; };
  }, [indice, proximo, anterior, fechar]);

  const atual = indice !== null ? produtos[indice] : null;

  return (
    <main>
      <section className="galeria">
        <div className="container">
          <h1 className="section-titulo">Galeria de Pelúcias</h1>
          <p className="section-subtitulo">Clique em qualquer imagem para ver em detalhes</p>
          {carregando && <Carregando />}
          {erro && <Erro mensagem={erro} aoTentarNovamente={recarregar} />}
          {produtos && (
            <div className="galeria-grid">
              {produtos.map((p, i) => (
                <div className="galeria-item" key={p.id} onClick={() => setIndice(i)}>
                  <img src={p.imagem} alt={p.nome} loading="lazy" />
                  <div className="galeria-overlay"><span>{p.nome}</span></div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {atual && (
        <>
          <div className="lightbox-overlay ativo" onClick={fechar}></div>
          <div className="lightbox ativo" role="dialog" aria-label={atual.nome}>
            <button className="lightbox-fechar" onClick={fechar} aria-label="Fechar">✕</button>
            <button className="lightbox-prev" onClick={anterior} aria-label="Anterior">❮</button>
            <button className="lightbox-next" onClick={proximo} aria-label="Próxima">❯</button>
            <div className="lightbox-conteudo">
              <img src={atual.imagem} alt={atual.nome} />
              <p>{atual.nome}</p>
            </div>
          </div>
        </>
      )}
    </main>
  );
}
