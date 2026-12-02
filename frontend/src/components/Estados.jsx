export function Carregando({ texto = 'Carregando...' }) {
  return (
    <div className="estado-carregando" role="status">
      <div className="spinner"></div>
      <p>{texto}</p>
      <small>Se for o primeiro acesso, o servidor gratuito pode levar até 30 segundos para acordar.</small>
    </div>
  );
}

export function Erro({ mensagem, aoTentarNovamente }) {
  return (
    <div className="estado-erro" role="alert">
      <p>😿 {mensagem}</p>
      {aoTentarNovamente && <button className="btn btn-secundario" onClick={aoTentarNovamente}>Tentar novamente</button>}
    </div>
  );
}
