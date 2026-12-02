import { Link } from 'react-router-dom';
import { formatarReal } from '../utils.js';

const CLASSE_BADGE = { roxo: '', rosa: 'badge-rosa', dourado: 'badge-dourado' };

export default function ProductCard({ produto }) {
  const { id, nome, imagem, badge, badge_cor, preco, disponibilidade } = produto;
  return (
    <div className={`card-produto ${disponibilidade === 'esgotado' ? 'card-esgotado' : ''}`}>
      <div className="card-imagem">
        <img src={imagem} alt={nome} loading="lazy" />
        {badge && <span className={`card-badge ${CLASSE_BADGE[badge_cor] ?? ''}`}>{badge}</span>}
      </div>
      <div className="card-info">
        <h3>{nome}</h3>
        <p>{disponibilidade === 'pre-venda' ? 'Pré-venda' : disponibilidade === 'esgotado' ? 'Esgotado' : 'Disponível'}</p>
        <div className="card-rodape">
          <strong>{formatarReal(preco)}</strong>
          <Link to={`/produto/${id}`} className="btn btn-primario">Ver mais</Link>
        </div>
      </div>
    </div>
  );
}
