const EQUIPE = [
  { nome: 'Alice Wonderland', cargo: 'Fundadora e Curadora', texto: 'Colecionadora desde a infância, cuida da seleção de cada peça que chega à loja.', emoji: '🎩' },
  { nome: 'Charlotte Hatter', cargo: 'Fundadora e Atendimento', texto: 'Responsável por ajudar cada cliente a encontrar a pelúcia perfeita.', emoji: '🫖' },
  { nome: 'Dinah Carroll', cargo: 'Logística e Embalagens', texto: 'Garante que cada pelúcia chegue protegida e com muito carinho até você.', emoji: '📦' },
];

export default function Sobre() {
  return (
    <main>
      <section className="historia">
        <div className="container">
          <div className="historia-grid">
            <div className="historia-imagem">
              <img src="/img/produtos/cheshire.jpg" alt="Nossa história" />
            </div>
            <div className="historia-conteudo">
              <h1>Nossa História</h1>
              <p>A Cheshire's Plushies nasceu em 2019 da paixão de duas amigas colecionadoras que não encontravam no mercado brasileiro as pelúcias raras que tanto amavam. O que começou como uma busca pessoal se transformou em uma loja dedicada a conectar colecionadores apaixonados com peças verdadeiramente únicas.</p>
              <p>Nosso nome é uma homenagem ao icônico Gato de Cheshire de Alice no País das Maravilhas — um personagem misterioso, encantador e sempre cheio de surpresas, assim como as pelúcias que encontramos para vocês.</p>
              <p>Hoje atendemos colecionadores em todo o Brasil, com curadoria cuidadosa de edições limitadas, importações exclusivas e parcerias com artistas independentes do mundo todo.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="equipe">
        <div className="container">
          <h2 className="section-titulo">Nossa Equipe</h2>
          <p className="section-subtitulo">Pessoas apaixonadas por pelúcias cuidando de cada detalhe</p>
          <div className="equipe-grid">
            {EQUIPE.map((m) => (
              <div className="equipe-card" key={m.nome}>
                <div className="equipe-foto equipe-emoji">{m.emoji}</div>
                <h3>{m.nome}</h3>
                <span>{m.cargo}</span>
                <p>{m.texto}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
