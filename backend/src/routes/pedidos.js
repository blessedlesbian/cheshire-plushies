import { Router } from "express";
import pool from "../db.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();
router.use(requireAuth);

const FRETE = 25.0;
const FRETE_GRATIS_ACIMA_DE = 350.0;

// POST /api/pedidos -> transforma o carrinho atual em um pedido
router.post("/", async (req, res) => {
  const { endereco_entrega } = req.body;
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const itens = await client.query(
      `SELECT ci.produto_id, ci.quantidade, p.preco
       FROM carrinho_itens ci
       JOIN produtos p ON p.id = ci.produto_id
       WHERE ci.usuario_id = $1`,
      [req.user.id]
    );

    if (itens.rows.length === 0) {
      await client.query("ROLLBACK");
      return res.status(400).json({ error: "Seu carrinho está vazio." });
    }

    const subtotal = itens.rows.reduce((s, i) => s + Number(i.preco) * i.quantidade, 0);
    const frete = subtotal > FRETE_GRATIS_ACIMA_DE ? 0 : FRETE;
    const total = subtotal + frete;

    const pedido = await client.query(
      `INSERT INTO pedidos (usuario_id, status, subtotal, frete, total, endereco_entrega)
       VALUES ($1, 'pendente', $2, $3, $4, $5)
       RETURNING *`,
      [req.user.id, subtotal, frete, total, endereco_entrega || null]
    );

    for (const item of itens.rows) {
      await client.query(
        `INSERT INTO pedido_itens (pedido_id, produto_id, quantidade, preco_unitario)
         VALUES ($1, $2, $3, $4)`,
        [pedido.rows[0].id, item.produto_id, item.quantidade, item.preco]
      );
    }

    await client.query("DELETE FROM carrinho_itens WHERE usuario_id = $1", [req.user.id]);

    await client.query("COMMIT");
    res.status(201).json(pedido.rows[0]);
  } catch (err) {
    await client.query("ROLLBACK");
    console.error(err);
    res.status(500).json({ error: "Erro ao finalizar o pedido." });
  } finally {
    client.release();
  }
});

// GET /api/pedidos -> histórico de pedidos do usuário logado
router.get("/", async (req, res) => {
  try {
    const pedidos = await pool.query(
      "SELECT * FROM pedidos WHERE usuario_id = $1 ORDER BY created_at DESC",
      [req.user.id]
    );
    res.json(pedidos.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Erro ao buscar pedidos." });
  }
});

export default router;
