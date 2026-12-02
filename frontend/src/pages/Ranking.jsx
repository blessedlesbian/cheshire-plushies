import { api } from '../api.js';
import { useApi } from '../hooks.js';
import { formatarData, formatarDolar, formatarReal } from '../utils.js';
import { Carregando, Erro } from '../components/Estados.jsx';

const MEDALHAS = ['🥇', '🥈', '🥉'];
const LINHAS = ['linha-ouro', 'linha-prata', 'linha-bronze'];

export default function Ranking() {
  const { dados, erro, carregando, recarregar } = useApi(() => api('/api/ranking'), []);

  return (
    <main>
      <section className="ranking">
        <div className="container">
          <h1 className="section-titulo">Rank das Pelúcias Mais Raras</h1>
          <p className="section-subtitulo">As peças mais disputadas por colecionadores ao redor do mundo</p>

          {carregando && <Carregando />}
          {erro && <Erro mensagem={erro} aoTentarNovamente={recarregar} />}

          {dados && (
            <>
              <div className={`cotacao-banner ${dados.cotacao.fallback ? 'cotacao-aviso' : ''}`}>
                <strong>💵 1 USD = {formatarReal(dados.cotacao.valor)}</strong>
                <span>
                  Fonte: {dados.cotacao.fonte}
                  {dados.cotacao.atualizadoEm && ` · atualizado em ${formatarData(dados.cotacao.atualizadoEm)}`}
                </span>
                {dados.cotacao.fallback && <span>Cotação indisponível no momento: valor aproximado.</span>}
              </div>

              <div className="tabela-wrapper">
                <table className="tabela-ranking">
                  <thead>
                    <tr><th>#</th><th>Foto</th><th>Nome</th><th>Ano</th><th>Valores Médios</th></tr>
                  </thead>
                  <tbody>
                    {dados.itens.map((p) => (
                      <tr key={p.id} className={LINHAS[p.posicao - 1] ?? ''}>
                        <td className="posicao">{MEDALHAS[p.posicao - 1] ?? p.posicao}</td>
                        <td><img src={p.imagem} alt={p.nome} /></td>
                        <td><strong>{p.nome}</strong></td>
                        <td>{p.ano ?? '—'}</td>
                        <td>
                          <span className="valor-dolar">{formatarDolar(p.valor_usd)}</span>
                          <span className="valor-real">{formatarReal(p.valor_brl)}</span>
                          <span className="valor-info">Mercado secundário</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
      </section>
    </main>
  );
}
