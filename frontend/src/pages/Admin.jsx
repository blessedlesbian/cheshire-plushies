import { useState } from 'react';
import Swal from 'sweetalert2';
import { api } from '../api.js';
import { useApi } from '../hooks.js';
import { CATEGORIAS, DISPONIBILIDADES, formatarData, formatarReal, nomeDe } from '../utils.js';
import { Carregando, Erro } from '../components/Estados.jsx';

const VAZIO = {
  nome: '', descricao: '', categoria: 'outros', preco: '', disponibilidade: 'disponivel',
  badge: '', badge_cor: 'roxo', imagem: '/img/produtos/cheshire.jpg', ano: '', valor_usd: '', destaque: false,
};
const IMAGENS = ['cheshire.jpg', 'freddy.jpg', 'kuromi.jpg', 'touhou-miku.png', 'touhou-reimu.png', 'touhou-marisa.png', 'touhou-reisen.png'];

function converterImagem(arquivo) {
  return new Promise((resolve, reject) => {
    if (!arquivo.type.startsWith('image/')) {
      reject(new Error('Selecione um arquivo de imagem (PNG, JPG ou WebP).'));
      return;
    }
    const url = URL.createObjectURL(arquivo);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      const max = 800;
      const escala = Math.min(1, max / Math.max(img.width, img.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(img.width * escala));
      canvas.height = Math.max(1, Math.round(img.height * escala));
      canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);

      const manterTransparencia = arquivo.type === 'image/png' || arquivo.type === 'image/webp';
      let dataUrl = canvas.toDataURL(manterTransparencia ? 'image/webp' : 'image/jpeg', 0.85);
      if (manterTransparencia && !dataUrl.startsWith('data:image/webp')) {
        dataUrl = canvas.toDataURL('image/png');
      }
      resolve(dataUrl);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Não foi possível ler a imagem selecionada.'));
    };
    img.src = url;
  });
}

function FormProduto({ inicial, aoSalvar, aoCancelar }) {
  const [form, setForm] = useState({ ...VAZIO, ...inicial, ano: inicial?.ano ?? '', valor_usd: inicial?.valor_usd ?? '' });
  const [erros, setErros] = useState({});
  const [enviando, setEnviando] = useState(false);
  const [nomeArquivo, setNomeArquivo] = useState('');
  const editando = Boolean(inicial?.id);
  const ehUpload = form.imagem.startsWith('data:image/');

  const mudar = (c) => (e) => {
    setForm((f) => ({ ...f, [c]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));
    setErros((x) => ({ ...x, [c]: '' }));
    if (c === 'imagem') setNomeArquivo('');
  };

  async function aoEscolherArquivo(e) {
    const arquivo = e.target.files?.[0];
    e.target.value = '';
    if (!arquivo) return;
    try {
      const dataUrl = await converterImagem(arquivo);
      setForm((f) => ({ ...f, imagem: dataUrl }));
      setNomeArquivo(arquivo.name);
      setErros((x) => ({ ...x, imagem: '' }));
    } catch (err) {
      setErros((x) => ({ ...x, imagem: err.message }));
    }
  }

  async function enviar(e) {
    e.preventDefault();
    setEnviando(true);
    try {
      const salvo = editando
        ? await api(`/api/produtos/${inicial.id}`, { metodo: 'PUT', corpo: form })
        : await api('/api/produtos', { metodo: 'POST', corpo: form });
      aoSalvar(salvo);
    } catch (err) {
      if (err.detalhes && Object.keys(err.detalhes).length) setErros(err.detalhes);
      else Swal.fire({ icon: 'error', title: 'Ops!', text: err.message, confirmButtonColor: '#7B2FBE' });
    } finally {
      setEnviando(false);
    }
  }

  const campo = (id, rotulo, controle) => (
    <div className="campo-grupo">
      <label htmlFor={`p-${id}`}>{rotulo}</label>
      {controle}
      <span className="campo-erro">{erros[id]}</span>
    </div>
  );
  const cls = (id) => (erros[id] ? 'invalido' : '');

  return (
    <form className="admin-form" onSubmit={enviar} noValidate>
      <h2>{editando ? `Editar produto #${inicial.id}` : 'Novo produto'}</h2>
      <div className="admin-form-grid">
        {campo('nome', 'Nome *', <input id="p-nome" value={form.nome} onChange={mudar('nome')} className={cls('nome')} />)}
        {campo('preco', 'Preço (R$) *', <input id="p-preco" type="number" step="0.01" min="0" value={form.preco} onChange={mudar('preco')} className={cls('preco')} />)}
        {campo('categoria', 'Categoria *', <select id="p-categoria" value={form.categoria} onChange={mudar('categoria')}>{CATEGORIAS.map((c) => <option key={c.valor} value={c.valor}>{c.nome}</option>)}</select>)}
        {campo('disponibilidade', 'Disponibilidade *', <select id="p-disponibilidade" value={form.disponibilidade} onChange={mudar('disponibilidade')}>{DISPONIBILIDADES.map((d) => <option key={d.valor} value={d.valor}>{d.nome}</option>)}</select>)}
        {campo('imagem', 'Imagem (upload, caminho ou URL) *', <div className="admin-imagem-campo">
          <div className="admin-imagem-acoes">
            {form.imagem && <img className="admin-img-preview" src={form.imagem} alt="Pré-visualização" />}
            <label className="btn btn-secundario admin-upload-btn">
              Enviar imagem
              <input type="file" accept="image/*" hidden onChange={aoEscolherArquivo} />
            </label>
            {ehUpload && (
              <button type="button" className="btn btn-secundario admin-upload-btn" onClick={() => { setForm((f) => ({ ...f, imagem: '' })); setNomeArquivo(''); }}>
                Remover
              </button>
            )}
          </div>
          {ehUpload && <small className="admin-arquivo-nome">{nomeArquivo || 'Imagem enviada do computador'}</small>}
          <input id="p-imagem" list="imagens" value={ehUpload ? '' : form.imagem} onChange={mudar('imagem')}
            placeholder={ehUpload ? 'Ou cole uma URL para substituir' : '/img/produtos/... ou https://...'} className={cls('imagem')} />
          <datalist id="imagens">{IMAGENS.map((i) => <option key={i} value={`/img/produtos/${i}`} />)}</datalist>
        </div>)}
        {campo('badge', 'Selo (ex.: Novo, Raro)', <input id="p-badge" value={form.badge} onChange={mudar('badge')} maxLength={30} className={cls('badge')} />)}
        {campo('badge_cor', 'Cor do selo', <select id="p-badge_cor" value={form.badge_cor} onChange={mudar('badge_cor')}><option value="roxo">Roxo</option><option value="rosa">Rosa</option><option value="dourado">Dourado</option></select>)}
        {campo('ano', 'Ano de lançamento', <input id="p-ano" type="number" value={form.ano} onChange={mudar('ano')} className={cls('ano')} />)}
        {campo('valor_usd', 'Valor de mercado (US$) — alimenta o Ranking', <input id="p-valor_usd" type="number" step="0.01" min="0" value={form.valor_usd} onChange={mudar('valor_usd')} className={cls('valor_usd')} />)}
      </div>
      {campo('descricao', 'Descrição', <textarea id="p-descricao" rows="3" value={form.descricao} onChange={mudar('descricao')} />)}
      <label className="checkbox-label"><input type="checkbox" checked={form.destaque} onChange={mudar('destaque')} /><span>Exibir em destaque na Home</span></label>
      <div className="admin-form-botoes">
        <button type="submit" className="btn btn-primario" disabled={enviando}>{enviando ? 'Salvando...' : 'Salvar'}</button>
        <button type="button" className="btn btn-secundario" onClick={aoCancelar}>Cancelar</button>
      </div>
    </form>
  );
}

function Produtos() {
  const { dados: produtos, erro, carregando, recarregar } = useApi(() => api('/api/produtos'), []);
  const [editando, setEditando] = useState(null);

  async function excluir(p) {
    const r = await Swal.fire({
      icon: 'warning', title: 'Excluir produto?', text: p.nome,
      showCancelButton: true, confirmButtonText: 'Excluir', cancelButtonText: 'Cancelar', confirmButtonColor: '#e74c3c',
    });
    if (!r.isConfirmed) return;
    try { await api(`/api/produtos/${p.id}`, { metodo: 'DELETE' }); recarregar(); }
    catch (e) { Swal.fire({ icon: 'error', title: 'Ops!', text: e.message, confirmButtonColor: '#7B2FBE' }); }
  }

  if (editando) {
    return <FormProduto inicial={editando} aoCancelar={() => setEditando(null)} aoSalvar={() => { setEditando(null); recarregar(); }} />;
  }
  return (
    <>
      <div className="admin-topo">
        <p>{produtos ? `${produtos.length} produtos cadastrados` : ''}</p>
        <button className="btn btn-primario" onClick={() => setEditando({})}>+ Novo produto</button>
      </div>
      {carregando && <Carregando />}
      {erro && <Erro mensagem={erro} aoTentarNovamente={recarregar} />}
      {produtos && (
        <div className="tabela-wrapper">
          <table className="tabela-admin">
            <thead><tr><th>Foto</th><th>Nome</th><th>Categoria</th><th>Preço</th><th>Status</th><th>Ações</th></tr></thead>
            <tbody>
              {produtos.map((p) => (
                <tr key={p.id}>
                  <td><img src={p.imagem} alt="" /></td>
                  <td>{p.nome}{p.destaque && ' ⭐'}</td>
                  <td>{nomeDe(CATEGORIAS, p.categoria)}</td>
                  <td>{formatarReal(p.preco)}</td>
                  <td>{nomeDe(DISPONIBILIDADES, p.disponibilidade)}</td>
                  <td className="admin-acoes">
                    <button className="btn btn-secundario" onClick={() => setEditando(p)}>Editar</button>
                    <button className="btn btn-perigo" onClick={() => excluir(p)}>Excluir</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}

function Mensagens() {
  const { dados: msgs, erro, carregando, recarregar } = useApi(() => api('/api/contato'), []);

  async function excluir(m) {
    const r = await Swal.fire({ icon: 'warning', title: 'Excluir mensagem?', showCancelButton: true, confirmButtonText: 'Excluir', cancelButtonText: 'Cancelar', confirmButtonColor: '#e74c3c' });
    if (!r.isConfirmed) return;
    try { await api(`/api/contato/${m.id}`, { metodo: 'DELETE' }); recarregar(); }
    catch (e) { Swal.fire({ icon: 'error', title: 'Ops!', text: e.message, confirmButtonColor: '#7B2FBE' }); }
  }

  return (
    <>
      {carregando && <Carregando />}
      {erro && <Erro mensagem={erro} aoTentarNovamente={recarregar} />}
      {msgs?.length === 0 && <p className="sem-resultados">Nenhuma mensagem recebida.</p>}
      {msgs?.map((m) => (
        <article className="pedido-card" key={m.id}>
          <header><strong>{m.nome} · {m.email}</strong><span>{formatarData(m.criado_em)}</span></header>
          <p className="msg-meta">{m.cidade} · {nomeDe(CATEGORIAS, m.categoria)} · {m.faixa_preco}{m.telefone && ` · ${m.telefone}`}{m.novidades && ' · aceita novidades'}</p>
          <p>{m.mensagem}</p>
          <footer><button className="btn btn-perigo" onClick={() => excluir(m)}>Excluir</button></footer>
        </article>
      ))}
    </>
  );
}

export default function Admin() {
  const [aba, setAba] = useState('produtos');
  return (
    <main>
      <section className="admin">
        <div className="container">
          <h1 className="section-titulo">Painel Administrativo</h1>
          <div className="abas">
            <button className={aba === 'produtos' ? 'ativo' : ''} onClick={() => setAba('produtos')}>Produtos</button>
            <button className={aba === 'mensagens' ? 'ativo' : ''} onClick={() => setAba('mensagens')}>Mensagens</button>
          </div>
          {aba === 'produtos' ? <Produtos /> : <Mensagens />}
        </div>
      </section>
    </main>
  );
}
