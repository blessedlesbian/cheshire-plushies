import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api, definirAoExpirarSessao, tokenSalvo } from '../api.js';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null);
  const [carregando, setCarregando] = useState(Boolean(tokenSalvo.ler()));

  const sair = useCallback(() => {
    tokenSalvo.limpar();
    setUsuario(null);
  }, []);

  useEffect(() => {
    definirAoExpirarSessao(sair);
  }, [sair]);

  useEffect(() => {
    if (!tokenSalvo.ler()) return;
    api('/api/auth/me')
      .then((r) => setUsuario(r.usuario))
      .catch(() => tokenSalvo.limpar())
      .finally(() => setCarregando(false));
  }, []);

  const entrar = useCallback(async (email, senha) => {
    const r = await api('/api/auth/login', { metodo: 'POST', corpo: { email, senha } });
    tokenSalvo.salvar(r.token);
    setUsuario(r.usuario);
    return r.usuario;
  }, []);

  const cadastrar = useCallback(async (nome, email, senha) => {
    const r = await api('/api/auth/register', { metodo: 'POST', corpo: { nome, email, senha } });
    tokenSalvo.salvar(r.token);
    setUsuario(r.usuario);
    return r.usuario;
  }, []);

  const valor = useMemo(
    () => ({ usuario, carregando, entrar, cadastrar, sair, ehAdmin: usuario?.role === 'admin' }),
    [usuario, carregando, entrar, cadastrar, sair]
  );
  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>;
}
