import { Router } from 'express';
import { query } from '../db.js';
import { ErroHttp } from '../errors.js';
import { autenticar, exigirAdmin } from '../middleware/auth.js';

const router = Router();

const CATEGORIAS = ['fnaf', 'sanrio', 'touhou', 'disney', 'outros'];
const DISPONIBILIDADES = ['disponivel', 'esgotado', 'pre-venda'];
const CORES = ['roxo', 'rosa', 'dourado'];

function validarProduto(corpo) {
  const detalhes = {};
  const nome = String(corpo?.nome ?? '').trim();
  const descricao = String(corpo?.descricao ?? '').trim();
  const categoria = String(corpo?.categoria ?? '');
  const disponibilidade = String(corpo?.disponibilidade ?? 'disponivel');
  const badge = String(corpo?.badge ?? '').trim();
  const badgeCor = String(corpo?.badge_cor ?? 'roxo');
  const imagem = String(corpo?.imagem ?? '').trim();
  const preco = Number(corpo?.preco);
  const ano = corpo?.ano === '' || corpo?.ano == null ? null : Number(corpo.ano);
  const valorUsd = corpo?.valor_usd === '' || corpo?.valor_usd == null ? null : Number(corpo.valor_usd);

  if (nome.length < 2 || nome.length > 150) detalhes.nome = 'Nome deve ter entre 2 e 150 caracteres.';
  if (!CATEGORIAS.includes(categoria)) detalhes.categoria = 'Categoria inválida.';
  if (!DISPONIBILIDADES.includes(disponibilidade)) detalhes.disponibilidade = 'Disponibilidade inválida.';
  if (corpo?.preco === '' || corpo?.preco == null || !Number.isFinite(preco) || preco < 0) detalhes.preco = 'Preço inválido.';
  if (!imagem) detalhes.imagem = 'Informe uma imagem (upload, caminho ou URL).';
  else if (!/^(\/|https?:\/\/|data:image\/)/i.test(imagem)) detalhes.imagem = 'Formato de imagem inválido.';
  else if (imagem.length > 1_500_000) detalhes.imagem = 'Imagem muito grande.';
  if (badge.length > 30) detalhes.badge = 'Selo deve ter até 30 caracteres.';
  if (!CORES.includes(badgeCor)) detalhes.badge_cor = 'Cor do selo inválida.';
  if (ano !== null && (!Number.isInteger(ano) || ano < 1900 || ano > 2100)) detalhes.ano = 'Ano inválido.';
  if (valorUsd !== null && (!Number.isFinite(valorUsd) || valorUsd < 0)) detalhes.valor_usd = 'Valor em dólar inválido.';

  if (Object.keys(detalhes).length) throw new ErroHttp(400, 'Dados inválidos.', detalhes);

  return [nome, descricao, categoria, preco, disponibilidade, badge, badgeCor, imagem, ano, valorUsd, Boolean(corpo?.destaque)];
}

function idDaRota(req) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) throw new ErroHttp(400, 'ID inválido.');
  return id;
}

router.get('/', async (req, res) => {
  const { categoria, preco, disponibilidade, busca, destaque } = req.query;
  const filtros = [];
  const params = [];

  if (categoria) { params.push(String(categoria)); filtros.push(`categoria = $${params.length}`); }
  if (disponibilidade) { params.push(String(disponibilidade)); filtros.push(`disponibilidade = $${params.length}`); }
  if (busca) { params.push(`%${String(busca).trim()}%`); filtros.push(`(nome ILIKE $${params.length} OR descricao ILIKE $${params.length})`); }
  if (destaque === 'true') filtros.push('destaque = TRUE');
  if (preco === 'ate150') filtros.push('preco <= 150');
  else if (preco === '150a250') filtros.push('preco > 150 AND preco <= 250');
  else if (preco === 'acima250') filtros.push('preco > 250');

  const where = filtros.length ? `WHERE ${filtros.join(' AND ')}` : '';
  const { rows } = await query(`SELECT * FROM produtos ${where} ORDER BY id`, params);
  res.json(rows);
});

router.get('/:id', async (req, res) => {
  const { rows } = await query('SELECT * FROM produtos WHERE id = $1', [idDaRota(req)]);
  if (!rows[0]) throw new ErroHttp(404, 'Produto não encontrado.');
  res.json(rows[0]);
});

router.post('/', autenticar, exigirAdmin, async (req, res) => {
  const valores = validarProduto(req.body);
  const { rows } = await query(
    `INSERT INTO produtos
      (nome, descricao, categoria, preco, disponibilidade, badge, badge_cor, imagem, ano, valor_usd, destaque)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) RETURNING *`,
    valores
  );
  res.status(201).json(rows[0]);
});

router.put('/:id', autenticar, exigirAdmin, async (req, res) => {
  const id = idDaRota(req);
  const valores = validarProduto(req.body);
  const { rows } = await query(
    `UPDATE produtos SET nome=$1, descricao=$2, categoria=$3, preco=$4, disponibilidade=$5,
       badge=$6, badge_cor=$7, imagem=$8, ano=$9, valor_usd=$10, destaque=$11
     WHERE id = $12 RETURNING *`,
    [...valores, id]
  );
  if (!rows[0]) throw new ErroHttp(404, 'Produto não encontrado.');
  res.json(rows[0]);
});

router.delete('/:id', autenticar, exigirAdmin, async (req, res) => {
  const { rowCount } = await query('DELETE FROM produtos WHERE id = $1', [idDaRota(req)]);
  if (!rowCount) throw new ErroHttp(404, 'Produto não encontrado.');
  res.status(204).end();
});

export default router;
