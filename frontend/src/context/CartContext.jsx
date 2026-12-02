import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api } from '../api.js';
import { useAuth } from './AuthContext.jsx';

const CartContext = createContext(null);
export const useCart = () => useContext(CartContext);

const VAZIO = { itens: [], subtotal: 0, frete: 0, total: 0 };

export function CartProvider({ children }) {
  const { usuario } = useAuth();
  const [carrinho, setCarrinho] = useState(VAZIO);
  const [carregando, setCarregando] = useState(false);

  const recarregar = useCallback(async () => {
    setCarregando(true);
    try {
      setCarrinho(await api('/api/carrinho'));
    } finally {
      setCarregando(false);
    }
  }, []);

  useEffect(() => {
    if (!usuario) { setCarrinho(VAZIO); return; }
    recarregar().catch(() => {});
  }, [usuario, recarregar]);

  const adicionar = useCallback(async (produtoId, quantidade = 1) => {
    setCarrinho(await api('/api/carrinho', { metodo: 'POST', corpo: { produto_id: produtoId, quantidade } }));
  }, []);
  const atualizar = useCallback(async (produtoId, quantidade) => {
    setCarrinho(await api(`/api/carrinho/${produtoId}`, { metodo: 'PUT', corpo: { quantidade } }));
  }, []);
  const remover = useCallback(async (produtoId) => {
    setCarrinho(await api(`/api/carrinho/${produtoId}`, { metodo: 'DELETE' }));
  }, []);

  const quantidadeTotal = carrinho.itens.reduce((s, i) => s + i.quantidade, 0);
  const valor = useMemo(
    () => ({ ...carrinho, carregando, quantidadeTotal, recarregar, adicionar, atualizar, remover }),
    [carrinho, carregando, quantidadeTotal, recarregar, adicionar, atualizar, remover]
  );
  return <CartContext.Provider value={valor}>{children}</CartContext.Provider>;
}
