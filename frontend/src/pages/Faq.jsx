import { useState } from 'react';
import { Link } from 'react-router-dom';

const PERGUNTAS = [
  ['Como comprar?', 'É simples! Navegue pelo nosso catálogo, escolha a pelúcia que você deseja e clique em "Ver mais". Na página do produto, adicione ao carrinho e finalize sua compra informando seu CEP. É preciso estar logado na sua conta.'],
  ['Entregam para todo o Brasil?', 'Sim! Entregamos para todos os estados brasileiros via Correios e transportadoras parceiras. O endereço é confirmado pelo seu CEP no carrinho. Para compras acima de R$ 350, o frete é gratuito!'],
  ['As pelúcias são originais?', 'Absolutamente! Todas as pelúcias vendidas na Cheshire\'s Plushies são 100% originais e acompanham certificado de autenticidade. Trabalhamos diretamente com fabricantes oficiais e colecionadores verificados. Nunca vendemos réplicas ou produtos não autorizados.'],
  ['Quais as formas de pagamento?', 'Aceitamos cartão de crédito em até 12x sem juros, cartão de débito, PIX com 5% de desconto e boleto bancário com vencimento em 3 dias úteis. Todas as transações são protegidas por criptografia SSL.'],
  ['Posso trocar ou devolver um produto?', 'Sim! Você tem até 7 dias após o recebimento para solicitar troca ou devolução, conforme o Código de Defesa do Consumidor. O produto deve estar em perfeitas condições, na embalagem original. Entre em contato pelo nosso formulário de contato e nossa equipe te ajudará.'],
  ['Como sei se uma pelúcia é rara?', 'Nossa equipe de curadoria classifica cada pelúcia com base em critérios como tiragem limitada, ano de lançamento, fabricante, estado de conservação e demanda no mercado colecionável. Você pode consultar nosso Ranking de Pelúcias Mais Raras, com valores atualizados pela cotação do dólar!'],
];

export default function Faq() {
  const [aberta, setAberta] = useState(null);

  return (
    <main>
      <section className="faq">
        <div className="container">
          <h1 className="section-titulo">Perguntas Frequentes</h1>
          <p className="section-subtitulo">Tiramos as principais dúvidas dos nossos colecionadores</p>

          <div className="accordion">
            {PERGUNTAS.map(([pergunta, resposta], i) => (
              <div className={`accordion-item ${aberta === i ? 'ativo' : ''}`} key={pergunta}>
                <button className="accordion-pergunta" aria-expanded={aberta === i} onClick={() => setAberta(aberta === i ? null : i)}>
                  {pergunta}
                  <span className="accordion-icone">+</span>
                </button>
                <div className="accordion-resposta" style={{ maxHeight: aberta === i ? '300px' : 0 }}>
                  <p>{resposta}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="faq-rodape">
            <p>Não encontrou sua resposta?</p>
            <Link to="/contato" className="btn btn-primario">Fale conosco</Link>
          </div>
        </div>
      </section>
    </main>
  );
}
