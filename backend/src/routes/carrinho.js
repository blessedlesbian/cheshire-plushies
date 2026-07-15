import { Router } from "express";
import pool from "../db.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();
router.use(requireAuth);

const FRETE = 25.0;
const FRETE_GRATIS_ACIMA_DE = 350.0;

async function montarResumo(usuarioId) {
  const itens = await pool.query(
    `SELECT ci.id, ci.quantidade, p.id AS produto_id, p.nome, p.preco, p.imagem_url
     FROM carrinho_itens ci
     JOIN produtos p ON p.id = ci.produto_id
     WHERE ci.usuario_id = $1
     ORDER BY ci.created_at`,
    [usuarioId]
  );

  const subtotal = itens.rows.reduce((soma, i) => soma + Number(i.preco) * i.quantidade, 0);
  const frete = subtotal === 0 ? 0 : subtotal > FRETE_GRATIS_ACIMA_DE ? 0 : FRETE;

  return { itens: itens.rows, subtotal, frete, total: subtotal + frete };
}

// GET /api/carrinho -> itens do usuário logado + resumo de valores
router.get("/", async (req, res) => {
  try {
    res.json(await montarResumo(req.user.id));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Erro ao buscar o carrinho." });
  }
});

// POST /api/carrinho -> adiciona (ou soma quantidade a) um produto
router.post("/", async (req, res) => {
  const { produto_id, quantidade } = req.body;
  if (!produto_id) return res.status(400).json({ error: "produto_id é obrigatório." });

  try {
    await pool.query(
      `INSERT INTO carrinho_itens (usuario_id, produto_id, quantidade)
       VALUES ($1, $2, $3)
       ON CONFLICT (usuario_id, produto_id)
       DO UPDATE SET quantidade = carrinho_itens.quantidade + EXCLUDED.quantidade`,
      [req.user.id, produto_id, quantidade || 1]
    );
    res.status(201).json(await montarResumo(req.user.id));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Erro ao adicionar item ao carrinho." });
  }
});

// PUT /api/carrinho/:itemId -> atualiza quantidade
router.put("/:itemId", async (req, res) => {
  const { quantidade } = req.body;
  if (!quantidade || quantidade < 1) {
    return res.status(400).json({ error: "Quantidade inválida." });
  }
  try {
    const atualizado = await pool.query(
      `UPDATE carrinho_itens SET quantidade = $1
       WHERE id = $2 AND usuario_id = $3 RETURNING id`,
      [quantidade, req.params.itemId, req.user.id]
    );
    if (atualizado.rows.length === 0) {
      return res.status(404).json({ error: "Item não encontrado no seu carrinho." });
    }
    res.json(await montarResumo(req.user.id));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Erro ao atualizar o item." });
  }
});

// DELETE /api/carrinho/:itemId -> remove item
router.delete("/:itemId", async (req, res) => {
  try {
    const removido = await pool.query(
      "DELETE FROM carrinho_itens WHERE id = $1 AND usuario_id = $2 RETURNING id",
      [req.params.itemId, req.user.id]
    );
    if (removido.rows.length === 0) {
      return res.status(404).json({ error: "Item não encontrado no seu carrinho." });
    }
    res.json(await montarResumo(req.user.id));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Erro ao remover o item." });
  }
});

export default router;
