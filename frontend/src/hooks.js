import { useCallback, useEffect, useState } from 'react';

export function useApi(buscar, deps = []) {
  const [estado, setEstado] = useState({ dados: null, erro: null, carregando: true });

  const executar = useCallback(() => {
    let ativo = true;
    setEstado((e) => ({ ...e, erro: null, carregando: true }));
    buscar()
      .then((dados) => ativo && setEstado({ dados, erro: null, carregando: false }))
      .catch((erro) => ativo && setEstado({ dados: null, erro: erro.message, carregando: false }));
    return () => { ativo = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  useEffect(() => executar(), [executar]);
  return { ...estado, recarregar: executar };
}
