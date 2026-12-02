import { Router } from 'express';
import { pool, query } from '../db.js';
import { ErroHttp } from '../errors.js';
import { autenticar } from '../middleware/auth.js';
import { carregarCarrinho } from './carrinho.js';
import { consultarCep, formatarEndereco, normalizarCep } from '../services/cep.js';

const router = Router();
router.use(autenticar);

router.get('/', async (req, res) => {
  const { rows } = await query(
    `SELECT p.id, p.subtotal, p.frete, p.total, p.cep, p.endereco, p.criado_em,
            COALESCE(json_agg(json_build_object(
              'produto_id', i.produto_id, 'nome', i.nome, 'preco', i.preco, 'quantidade', i.quantidade
            ) ORDER BY i.id) FILTER (WHERE i.id IS NOT NULL), '[]') AS itens
       FROM pedidos p LEFT JOIN pedido_itens i ON i.pedido_id = p.id
      WHERE p.usuario_id = $1
      GROUP BY p.id ORDER BY p.criado_em DESC, p.id DESC`,
    [req.usuario.id]
  );
  res.json(rows);
});

router.post('/', async (req, res) => {
  const cep = normalizarCep(req.body?.cep);
  if (cep.length !== 8) throw new ErroHttp(400, 'Informe um CEP válido (8 dígitos).', { cep: 'CEP deve ter 8 dígitos.' });

  const endereco = formatarEndereco(await consultarCep(cep));

  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const carrinho = await carregarCarrinho(req.usuario.id, (t, p) => client.query(t, p));
    if (!carrinho.itens.length) throw new ErroHttp(400, 'Seu carrinho está vazio.');
    if (carrinho.itens.some((i) => i.disponibilidade === 'esgotado')) {
      throw new ErroHttp(409, 'Há itens esgotados no carrinho. Remova-os para continuar.');
    }

    const { rows } = await client.query(
      `INSERT INTO pedidos (usuario_id, subtotal, frete, total, cep, endereco)
       VALUES ($1,$2,$3,$4,$5,$6) RETURNING id, subtotal, frete, total, cep, endereco, criado_em`,
      [req.usuario.id, carrinho.subtotal, carrinho.frete, carrinho.total, cep, endereco]
    );
    const pedido = rows[0];

    for (const i of carrinho.itens) {
      await client.query(
        'INSERT INTO pedido_itens (pedido_id, produto_id, nome, preco, quantidade) VALUES ($1,$2,$3,$4,$5)',
        [pedido.id, i.produto_id, i.nome, i.preco, i.quantidade]
      );
    }
    await client.query('DELETE FROM carrinho_itens WHERE usuario_id = $1', [req.usuario.id]);
    await client.query('COMMIT');

    res.status(201).json({
      ...pedido,
      itens: carrinho.itens.map((i) => ({ produto_id: i.produto_id, nome: i.nome, preco: i.preco, quantidade: i.quantidade })),
    });
  } catch (erro) {
    await client.query('ROLLBACK');
    throw erro;
  } finally {
    client.release();
  }
});

export default router;
