import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';
import { api } from '../api.js';
import { useCart } from '../context/CartContext.jsx';
import { formatarReal } from '../utils.js';
import { Carregando } from '../components/Estados.jsx';

const mascararCep = (v) => {
  const n = v.replace(/\D/g, '').slice(0, 8);
  return n.length > 5 ? `${n.slice(0, 5)}-${n.slice(5)}` : n;
};

export default function Carrinho() {
  const { itens, subtotal, frete, total, carregando, atualizar, remover, recarregar } = useCart();
  const navigate = useNavigate();
  const [cep, setCep] = useState('');
  const [endereco, setEndereco] = useState(null);
  const [erroCep, setErroCep] = useState('');
  const [buscandoCep, setBuscandoCep] = useState(false);
  const [finalizando, setFinalizando] = useState(false);

  const erro = (e) => Swal.fire({ icon: 'error', title: 'Ops!', text: e.message, confirmButtonColor: '#7B2FBE' });

  async function buscarCep() {
    setErroCep(''); setEndereco(null);
    if (cep.replace(/\D/g, '').length !== 8) { setErroCep('Digite um CEP com 8 dígitos.'); return; }
    setBuscandoCep(true);
    try {
      setEndereco(await api(`/api/cep/${cep.replace(/\D/g, '')}`));
    } catch (e) {
      setErroCep(e.message);
    } finally {
      setBuscandoCep(false);
    }
  }

  async function finalizar() {
    if (cep.replace(/\D/g, '').length !== 8) { setErroCep('Informe o CEP de entrega para finalizar.'); return; }
    setFinalizando(true);
    try {
      const pedido = await api('/api/pedidos', { metodo: 'POST', corpo: { cep } });
      await recarregar();
      await Swal.fire({
        icon: 'success', title: 'Pedido realizado! 💜',
        html: `Pedido <b>#${pedido.id}</b> no valor de <b>${formatarReal(pedido.total)}</b>.${pedido.endereco ? `<br>Entrega: ${pedido.endereco}` : ''}`,
        confirmButtonColor: '#7B2FBE',
      });
      navigate('/pedidos');
    } catch (e) {
      if (e.detalhes?.cep) setErroCep(e.detalhes.cep); else if (e.status === 404) setErroCep(e.message); else erro(e);
    } finally {
      setFinalizando(false);
    }
  }

  const alterar = (fn) => fn().catch(erro);

  return (
    <main>
      <section className="carrinho">
        <div className="container">
          <h1 className="section-titulo">Meu Carrinho</h1>

          {carregando && itens.length === 0 ? <Carregando /> : itens.length === 0 ? (
            <div className="carrinho-vazio">
              <p>Seu carrinho está vazio 🐾</p>
              <Link to="/catalogo" className="btn btn-primario">Ver Catálogo</Link>
            </div>
          ) : (
            <div className="carrinho-grid">
              <div className="carrinho-itens">
                {itens.map((i) => (
                  <div className="carrinho-item" key={i.produto_id}>
                    <img src={i.imagem} alt={i.nome} />
                    <div className="item-info">
                      <h3><Link to={`/produto/${i.produto_id}`}>{i.nome}</Link></h3>
                      <span>{formatarReal(i.preco)} cada{i.disponibilidade === 'pre-venda' ? ' · pré-venda' : ''}</span>
                    </div>
                    <div className="item-quantidade">
                      <button className="btn-quantidade" aria-label="Diminuir" disabled={i.quantidade <= 1}
                        onClick={() => alterar(() => atualizar(i.produto_id, i.quantidade - 1))}>−</button>
                      <span className="quantidade">{i.quantidade}</span>
                      <button className="btn-quantidade" aria-label="Aumentar" disabled={i.quantidade >= 10}
                        onClick={() => alterar(() => atualizar(i.produto_id, i.quantidade + 1))}>+</button>
                    </div>
                    <div className="item-preco"><strong>{formatarReal(i.preco * i.quantidade)}</strong></div>
                    <button className="item-remover" aria-label={`Remover ${i.nome}`} onClick={() => alterar(() => remover(i.produto_id))}>✕</button>
                  </div>
                ))}
              </div>

              <aside className="carrinho-resumo">
                <h2>Resumo do Pedido</h2>

                <div className="cep-bloco">
                  <label htmlFor="cep">CEP de entrega</label>
                  <div className="cep-linha">
                    <input id="cep" value={cep} onChange={(e) => { setCep(mascararCep(e.target.value)); setEndereco(null); setErroCep(''); }}
                      placeholder="00000-000" inputMode="numeric" className={erroCep ? 'invalido' : ''} />
                    <button className="btn btn-secundario" onClick={buscarCep} disabled={buscandoCep}>{buscandoCep ? '...' : 'Buscar'}</button>
                  </div>
                  {erroCep && <span className="campo-erro">{erroCep}</span>}
                  {endereco && <p className="cep-endereco">📍 {[endereco.logradouro, endereco.bairro, `${endereco.cidade}/${endereco.uf}`].filter(Boolean).join(' - ')}</p>}
                </div>

                <div className="resumo-linha"><span>Subtotal</span><span>{formatarReal(subtotal)}</span></div>
                <div className="resumo-linha"><span>Frete</span><span>{frete === 0 ? 'Grátis' : formatarReal(frete)}</span></div>
                {frete > 0 && <p className="frete-dica">Faltam {formatarReal(350.01 - subtotal)} para frete grátis.</p>}
                <div className="resumo-linha resumo-total"><span>Total</span><strong>{formatarReal(total)}</strong></div>

                <button className="btn btn-primario btn-finalizar" onClick={finalizar} disabled={finalizando}>
                  {finalizando ? 'Processando...' : 'Finalizar Compra'}
                </button>
                <Link to="/catalogo" className="btn btn-secundario btn-continuar">Continuar comprando</Link>
              </aside>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
