import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import { useApi } from '../hooks.js';
import ProductCard from '../components/ProductCard.jsx';
import { Carregando, Erro } from '../components/Estados.jsx';

const DEPOIMENTOS = [
  { nome: 'Ana Lima', texto: 'Fiquei apaixonada pelo Freddy! Embalagem incrível, chegou super rápido e a pelúcia é ainda mais linda pessoalmente.' },
  { nome: 'Carlos Mendes', texto: 'Coleciono pelúcias há anos e nunca vi qualidade assim. A Cheshire\'s é referência quando o assunto é raridade.' },
  { nome: 'Julia Ferreira', texto: 'Atendimento humanizado de verdade! Me ajudaram a escolher a pelúcia perfeita de presente. Recomendo demais!' },
];

const DIFERENCIAIS = [
  ['🌟', 'Peças Exclusivas', 'Trabalhamos apenas com edições limitadas e itens raros que você não encontra em lojas convencionais.'],
  ['🔒', 'Compra Segura', 'Pagamento protegido e entrega rastreada para você receber sua pelúcia com total segurança.'],
  ['📦', 'Embalagem Especial', 'Cada pelúcia é embalada com carinho em caixa temática, perfeita para presente ou coleção.'],
  ['💜', 'Atendimento Humanizado', 'Nossa equipe é apaixonada por pelúcias e está pronta para te ajudar a encontrar a peça ideal.'],
];

function Depoimentos() {
  const [atual, setAtual] = useState(0);
  const total = DEPOIMENTOS.length;

  useEffect(() => {
    const t = setInterval(() => setAtual((a) => (a + 1) % total), 6000);
    return () => clearInterval(t);
  }, [total, atual]);

  const d = DEPOIMENTOS[atual];
  return (
    <div className="carrossel">
      <button className="carrossel-seta" aria-label="Anterior" onClick={() => setAtual((atual - 1 + total) % total)}>❮</button>
      <div className="depoimento-card" key={atual}>
        <div className="depoimento-topo">
          <div className="depoimento-avatar">{d.nome[0]}</div>
          <div className="depoimento-estrelas">⭐⭐⭐⭐⭐</div>
        </div>
        <p>"{d.texto}"</p>
        <strong>{d.nome}</strong>
      </div>
      <button className="carrossel-seta" aria-label="Próximo" onClick={() => setAtual((atual + 1) % total)}>❯</button>
      <div className="carrossel-pontos">
        {DEPOIMENTOS.map((_, i) => (
          <button key={i} aria-label={`Depoimento ${i + 1}`} className={i === atual ? 'ativo' : ''} onClick={() => setAtual(i)} />
        ))}
      </div>
    </div>
  );
}

export default function Home() {
  const { dados: destaques, erro, carregando, recarregar } = useApi(
    () => api('/api/produtos', { params: { destaque: 'true' } }), []
  );

  return (
    <main>
      <section className="hero">
        <div className="hero-imagem fade-in">
          <img src="/img/produtos/cheshire.jpg" alt="Pelúcia rara em destaque" />
        </div>
        <div className="hero-conteudo fade-in">
          <h1>De colecionador<br /><span>para colecionador!</span></h1>
          <p>Pelúcias raras e edições limitadas para quem leva a coleção a sério. Encontre sua próxima pelúcia aqui.</p>
          <div className="hero-botoes">
            <Link to="/catalogo" className="btn btn-primario">Ver Catálogo</Link>
            <Link to="/galeria" className="btn btn-secundario">Coleções Exclusivas</Link>
          </div>
        </div>
      </section>

      <section className="destaques">
        <div className="container">
          <h2 className="section-titulo">Pelúcias em Destaque</h2>
          <p className="section-subtitulo">As queridinhas da nossa coleção atual</p>
          {carregando && <Carregando />}
          {erro && <Erro mensagem={erro} aoTentarNovamente={recarregar} />}
          {destaques && (
            <div className="destaques-grid">
              {destaques.map((p) => <ProductCard key={p.id} produto={p} />)}
            </div>
          )}
          <div className="destaques-rodape">
            <Link to="/catalogo" className="btn btn-secundario">Ver catálogo completo</Link>
          </div>
        </div>
      </section>

      <section className="depoimentos">
        <div className="container">
          <h2 className="section-titulo">O que nossos clientes dizem</h2>
          <Depoimentos />
        </div>
      </section>

      <section className="diferenciais">
        <div className="container">
          <h2 className="section-titulo">Por que escolher a Cheshire's?</h2>
          <p className="section-subtitulo">Mais do que pelúcias — uma experiência mágica</p>
          <div className="diferenciais-grid">
            {DIFERENCIAIS.map(([icone, titulo, texto]) => (
              <div className="diferencial-card" key={titulo}>
                <div className="diferencial-icone">{icone}</div>
                <h3>{titulo}</h3>
                <p>{texto}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="cta">
        <div className="container">
          <div className="cta-conteudo">
            <h2>Pronta para encontrar sua pelúcia dos sonhos? ✨</h2>
            <p>Explore nosso catálogo completo e descubra edições limitadas esperando por você.</p>
            <Link to="/catalogo" className="btn btn-primario">Explorar Catálogo</Link>
          </div>
        </div>
      </section>
    </main>
  );
}
