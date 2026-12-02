import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Login({ modo = 'login' }) {
  const cadastro = modo === 'cadastro';
  const { usuario, entrar, cadastrar } = useAuth();
  const navigate = useNavigate();
  const local = useLocation();
  const destino = local.state?.de || '/';

  const [form, setForm] = useState({ nome: '', email: '', senha: '' });
  const [erros, setErros] = useState({});
  const [erroGeral, setErroGeral] = useState('');
  const [enviando, setEnviando] = useState(false);

  if (usuario) return <Navigate to={destino} replace />;

  const mudar = (campo) => (e) => {
    setForm((f) => ({ ...f, [campo]: e.target.value }));
    setErros((x) => ({ ...x, [campo]: '' }));
  };

  async function enviar(e) {
    e.preventDefault();
    const novos = {};
    if (cadastro && form.nome.trim().length < 2) novos.nome = 'Informe seu nome.';
    if (!EMAIL_REGEX.test(form.email.trim())) novos.email = 'Digite um e-mail válido.';
    if (!form.senha) novos.senha = 'Informe a senha.';
    else if (cadastro && form.senha.length < 6) novos.senha = 'A senha deve ter pelo menos 6 caracteres.';
    setErros(novos);
    setErroGeral('');
    if (Object.keys(novos).length) return;

    setEnviando(true);
    try {
      if (cadastro) await cadastrar(form.nome.trim(), form.email.trim(), form.senha);
      else await entrar(form.email.trim(), form.senha);
      navigate(destino, { replace: true });
    } catch (err) {
      if (err.detalhes && Object.keys(err.detalhes).length) setErros(err.detalhes);
      else setErroGeral(err.message);
    } finally {
      setEnviando(false);
    }
  }

  const campo = (id, rotulo, tipo, placeholder, autoComplete) => (
    <div className="campo-grupo">
      <label htmlFor={id}>{rotulo}</label>
      <input id={id} type={tipo} value={form[id]} onChange={mudar(id)} placeholder={placeholder}
        autoComplete={autoComplete} className={erros[id] ? 'invalido' : ''} />
      <span className="campo-erro">{erros[id]}</span>
    </div>
  );

  return (
    <main>
      <section className="auth">
        <div className="auth-card">
          <h1 className="section-titulo">{cadastro ? 'Criar conta' : 'Entrar'}</h1>
          <p className="section-subtitulo">
            {cadastro ? 'Cadastre-se para montar seu carrinho e acompanhar pedidos' : 'Acesse sua conta Cheshire\'s'}
          </p>

          <form onSubmit={enviar} noValidate>
            {cadastro && campo('nome', 'Nome completo', 'text', 'Seu nome', 'name')}
            {campo('email', 'E-mail', 'email', 'seu@email.com', 'email')}
            {campo('senha', 'Senha', 'password', cadastro ? 'Mínimo 6 caracteres' : 'Sua senha', cadastro ? 'new-password' : 'current-password')}
            {erroGeral && <p className="auth-erro" role="alert">{erroGeral}</p>}
            <button type="submit" className="btn btn-primario auth-botao" disabled={enviando}>
              {enviando ? 'Aguarde...' : cadastro ? 'Cadastrar' : 'Entrar'}
            </button>
          </form>

          <p className="auth-troca">
            {cadastro ? <>Já tem conta? <Link to="/login" state={local.state}>Entrar</Link></>
                      : <>Ainda não tem conta? <Link to="/cadastro" state={local.state}>Cadastre-se</Link></>}
          </p>
        </div>
      </section>
    </main>
  );
}
