import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer>
      <div className="footer-grid">
        <div>
          <h3>Cheshire's Plushies</h3>
          <p>Pelúcias raras e mágicas para colecionadores apaixonados.</p>
        </div>
        <div>
          <h3>Navegação</h3>
          <ul>
            <li><Link to="/">Home</Link></li>
            <li><Link to="/catalogo">Catálogo</Link></li>
            <li><Link to="/ranking">Ranking</Link></li>
            <li><Link to="/galeria">Galeria</Link></li>
            <li><Link to="/sobre">Sobre</Link></li>
            <li><Link to="/faq">FAQ</Link></li>
            <li><Link to="/contato">Contato</Link></li>
          </ul>
        </div>
        <div>
          <h3>Contato</h3>
          <p>contato@cheshiresplushies.com</p>
          <p>Segunda a Sexta, 9h às 18h</p>
        </div>
      </div>
      <div className="footer-bottom">
        <p>&copy; {new Date().getFullYear()} Cheshire's Plushies. Todos os direitos reservados.</p>
      </div>
    </footer>
  );
}
