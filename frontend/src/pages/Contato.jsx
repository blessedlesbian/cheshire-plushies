import { useEffect, useState } from 'react';
import Swal from 'sweetalert2';
import { api } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { CATEGORIAS } from '../utils.js';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Contato() {
  const { usuario } = useAuth();
  const inicial = { nome: usuario?.nome ?? '', email: usuario?.email ?? '', telefone: '', cidade: '', categoria: '', faixa_preco: '', mensagem: '', novidades: false };
  const [form, setForm] = useState(inicial);
  const [erros, setErros] = useState({});
  const [enviando, setEnviando] = useState(false);

  useEffect(() => {
    if (!usuario) return;
    setForm((f) => ({ ...f, nome: f.nome || usuario.nome, email: f.email || usuario.email }));
  }, [usuario]);

  const mudar = (campo) => (e) => {
    setForm((f) => ({ ...f, [campo]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));
    setErros((x) => ({ ...x, [campo]: '' }));
  };

  async function enviar(e) {
    e.preventDefault();
    const novos = {};
    if (!form.nome.trim()) novos.nome = 'Nome é obrigatório.';
    if (!form.email.trim()) novos.email = 'E-mail é obrigatório.';
    else if (!EMAIL_REGEX.test(form.email.trim())) novos.email = 'Digite um e-mail válido.';
    if (!form.cidade.trim()) novos.cidade = 'Cidade é obrigatória.';
    if (!form.categoria) novos.categoria = 'Selecione uma categoria.';
    if (!form.faixa_preco) novos.faixa_preco = 'Selecione uma faixa de preço.';
    if (!form.mensagem.trim()) novos.mensagem = 'Mensagem é obrigatória.';
    setErros(novos);
    if (Object.keys(novos).length) return;

    setEnviando(true);
    try {
      await api('/api/contato', { metodo: 'POST', corpo: form });
      await Swal.fire({ icon: 'success', title: 'Mensagem enviada! 💜', text: 'Nossa equipe responderá em até 24 horas.', confirmButtonColor: '#7B2FBE' });
      setForm({ ...inicial, nome: form.nome, email: form.email });
    } catch (err) {
      if (err.detalhes && Object.keys(err.detalhes).length) setErros(err.detalhes);
      else Swal.fire({ icon: 'error', title: 'Ops!', text: err.message, confirmButtonColor: '#7B2FBE' });
    } finally {
      setEnviando(false);
    }
  }

  const grupo = (id, rotulo, controle) => (
    <div className="campo-grupo">
      <label htmlFor={id}>{rotulo}</label>
      {controle}
      <span className="campo-erro">{erros[id]}</span>
    </div>
  );
  const cls = (id) => (erros[id] ? 'invalido' : '');

  return (
    <main>
      <section className="contato">
        <div className="container">
          <h1 className="section-titulo">Entre em Contato</h1>
          <p className="section-subtitulo">Preencha o formulário e nossa equipe responderá em até 24h</p>

          <div className="contato-grid">
            <div className="contato-formulario">
              <form onSubmit={enviar} noValidate>
                {grupo('nome', 'Nome completo *', <input id="nome" value={form.nome} onChange={mudar('nome')} placeholder="Seu nome completo" className={cls('nome')} />)}
                {grupo('email', 'E-mail *', <input id="email" type="email" value={form.email} onChange={mudar('email')} placeholder="seu@email.com" className={cls('email')} />)}
                {grupo('telefone', 'Telefone', <input id="telefone" type="tel" value={form.telefone} onChange={mudar('telefone')} placeholder="(00) 00000-0000" />)}
                {grupo('cidade', 'Cidade *', <input id="cidade" value={form.cidade} onChange={mudar('cidade')} placeholder="Sua cidade" className={cls('cidade')} />)}
                {grupo('categoria', 'Categoria de interesse *',
                  <select id="categoria" value={form.categoria} onChange={mudar('categoria')} className={cls('categoria')}>
                    <option value="">Selecione</option>
                    {CATEGORIAS.map((c) => <option key={c.valor} value={c.valor}>{c.nome}</option>)}
                  </select>)}
                {grupo('faixa_preco', 'Faixa de preço *',
                  <select id="faixa_preco" value={form.faixa_preco} onChange={mudar('faixa_preco')} className={cls('faixa_preco')}>
                    <option value="">Selecione</option>
                    <option value="ate150">Até R$ 150</option>
                    <option value="150a250">R$ 150 a R$ 250</option>
                    <option value="acima250">Acima de R$ 250</option>
                  </select>)}
                {grupo('mensagem', 'Mensagem *', <textarea id="mensagem" rows="5" value={form.mensagem} onChange={mudar('mensagem')} placeholder="Escreva sua mensagem aqui..." className={cls('mensagem')} />)}

                <div className="campo-grupo campo-checkbox">
                  <label className="checkbox-label">
                    <input type="checkbox" checked={form.novidades} onChange={mudar('novidades')} />
                    <span>Aceito receber novidades e promoções da Cheshire's Plushies</span>
                  </label>
                </div>

                <button type="submit" className="btn btn-primario btn-enviar" disabled={enviando}>{enviando ? 'Enviando...' : 'Enviar mensagem'}</button>
              </form>
            </div>

            <div className="contato-info">
              {[['📧', 'E-mail', 'contato@cheshiresplushies.com'], ['⏰', 'Horário de atendimento', 'Segunda a Sexta, 9h às 18h'],
                ['📦', 'Entrega', 'Para todo o Brasil via Correios'], ['💜', 'Redes Sociais', '@cheshiresplushies em todas as plataformas']].map(([i, t, p]) => (
                <div className="info-card" key={t}><div className="info-icone">{i}</div><h3>{t}</h3><p>{p}</p></div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
