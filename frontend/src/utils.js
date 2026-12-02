const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

export const formatarReal = (v) => brl.format(v ?? 0);
export const formatarDolar = (v) => usd.format(v ?? 0);
export const formatarData = (iso) =>
  new Date(iso).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' });

export const CATEGORIAS = [
  { valor: 'fnaf', nome: "Five Nights at Freddy's" },
  { valor: 'sanrio', nome: 'Sanrio' },
  { valor: 'touhou', nome: 'TouHou' },
  { valor: 'disney', nome: 'Disney' },
  { valor: 'outros', nome: 'Outros' },
];

export const DISPONIBILIDADES = [
  { valor: 'disponivel', nome: 'Disponível' },
  { valor: 'esgotado', nome: 'Esgotado' },
  { valor: 'pre-venda', nome: 'Pré-venda' },
];

export const nomeDe = (lista, valor) => lista.find((i) => i.valor === valor)?.nome ?? valor;
