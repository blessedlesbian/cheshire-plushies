import { Router } from "express";
import pool from "../db.js";

const router = Router();

// GET /api/produtos?categoria=touhou&preco=acima250&disponibilidade=disponivel&busca=miku
router.get("/", async (req, res) => {
  const { categoria, preco, disponibilidade, busca, ordenar } = req.query;
  const condicoes = [];
  const valores = [];

  if (categoria) {
    valores.push(categoria);
    condicoes.push(`c.slug = $${valores.length}`);
  }
  if (disponibilidade) {
    valores.push(disponibilidade);
    condicoes.push(`p.disponibilidade = $${valores.length}`);
  }
  if (busca) {
    valores.push(`%${busca}%`);
    condicoes.push(`p.nome ILIKE $${valores.length}`);
  }
  // faixa de preço no mesmo formato usado no filtro do site: ate150, 150a250, acima250
  if (preco === "ate150") condicoes.push("p.preco <= 150");
  if (preco === "150a250") condicoes.push("p.preco > 150 AND p.preco <= 250");
  if (preco === "acima250") condicoes.push("p.preco > 250");

  const where = condicoes.length ? `WHERE ${condicoes.join(" AND ")}` : "";
  const orderBy = ordenar === "rank"
    ? "ORDER BY p.posicao_rank NULLS LAST"
    : "ORDER BY p.created_at DESC";

  try {
    const result = await pool.query(
      `SELECT p.*, c.slug AS categoria_slug, c.nome AS categoria_nome
       FROM produtos p
       LEFT JOIN categorias c ON c.id = p.categoria_id
       ${where}
       ${orderBy}`,
      valores
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Erro ao buscar produtos." });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT p.*, c.slug AS categoria_slug, c.nome AS categoria_nome
       FROM produtos p
       LEFT JOIN categorias c ON c.id = p.categoria_id
       WHERE p.id = $1`,
      [req.params.id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Produto não encontrado." });
    }
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Erro ao buscar o produto." });
  }
});

export default router;
