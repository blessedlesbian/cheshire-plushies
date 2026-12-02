import { Router } from 'express';
import { query } from '../db.js';
import { config } from '../config.js';
import { ErroHttp } from '../errors.js';
import { autenticar } from '../middleware/auth.js';

const router = Router();
router.use(autenticar);

export function calcularResumo(itens) {
  const subtotal = Math.round(itens.reduce((s, i) => s + i.preco * i.quantidade, 0) * 100) / 100;
  const frete = subtotal === 0 || subtotal > config.freteGratisAcima ? 0 : config.freteFixo;
  return { subtotal, frete, total: Math.round((subtotal + frete) * 100) / 100 };
}

export async function carregarCarrinho(usuarioId, executor = query) {
  const { rows } = await executor(
    `SELECT p.id AS produto_id, p.nome, p.descricao, p.preco, p.imagem, p.disponibilidade, c.quantidade
       FROM carrinho_itens c JOIN produtos p ON p.id = c.produto_id
      WHERE c.usuario_id = $1 ORDER BY c.id`,
    [usuarioId]
  );
  return { itens: rows, ...calcularResumo(rows) };
}

function lerQuantidade(valor, padrao) {
  const q = valor === undefined ? padrao : Number(valor);
  if (!Number.isInteger(q) || q < 1 || q > config.limiteQuantidade) {
    throw new ErroHttp(400, `Quantidade deve ser de 1 a ${config.limiteQuantidade}.`);
  }
  return q;
}

function lerProdutoId(valor) {
  const id = Number(valor);
  if (!Number.isInteger(id) || id < 1) throw new ErroHttp(400, 'Produto inválido.');
  return id;
}

router.get('/', async (req, res) => {
  res.json(await carregarCarrinho(req.usuario.id));
});

router.post('/', async (req, res) => {
  const produtoId = lerProdutoId(req.body?.produto_id);
  const quantidade = lerQuantidade(req.body?.quantidade, 1);

  const { rows } = await query('SELECT disponibilidade FROM produtos WHERE id = $1', [produtoId]);
  if (!rows[0]) throw new ErroHttp(404, 'Produto não encontrado.');
  if (rows[0].disponibilidade === 'esgotado') throw new ErroHttp(409, 'Este produto está esgotado.');

  await query(
    `INSERT INTO carrinho_itens (usuario_id, produto_id, quantidade) VALUES ($1, $2, $3)
     ON CONFLICT (usuario_id, produto_id)
     DO UPDATE SET quantidade = LEAST(carrinho_itens.quantidade + EXCLUDED.quantidade, $4)`,
    [req.usuario.id, produtoId, quantidade, config.limiteQuantidade]
  );
  res.status(201).json(await carregarCarrinho(req.usuario.id));
});

router.put('/:produtoId', async (req, res) => {
  const produtoId = lerProdutoId(req.params.produtoId);
  const quantidade = lerQuantidade(req.body?.quantidade);
  const { rowCount } = await query(
    'UPDATE carrinho_itens SET quantidade = $1 WHERE usuario_id = $2 AND produto_id = $3',
    [quantidade, req.usuario.id, produtoId]
  );
  if (!rowCount) throw new ErroHttp(404, 'Item não está no carrinho.');
  res.json(await carregarCarrinho(req.usuario.id));
});

router.delete('/:produtoId', async (req, res) => {
  const produtoId = lerProdutoId(req.params.produtoId);
  const { rowCount } = await query(
    'DELETE FROM carrinho_itens WHERE usuario_id = $1 AND produto_id = $2',
    [req.usuario.id, produtoId]
  );
  if (!rowCount) throw new ErroHttp(404, 'Item não está no carrinho.');
  res.json(await carregarCarrinho(req.usuario.id));
});

export default router;
