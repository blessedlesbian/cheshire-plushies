import { Router } from "express";
import pool from "../db.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

// GET /api/depoimentos -> só os aprovados (usado na home)
router.get("/", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT id, nome_cliente, foto_url, nota, comentario, created_at FROM depoimentos WHERE aprovado = TRUE ORDER BY created_at DESC"
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Erro ao buscar depoimentos." });
  }
});

// POST /api/depoimentos -> cliente logado deixa uma avaliação (fica pendente de aprovação)
router.post("/", requireAuth, async (req, res) => {
  const { nota, comentario, foto_url } = req.body;
  if (!nota || !comentario) {
    return res.status(400).json({ error: "Nota e comentário são obrigatórios." });
  }
  try {
    const result = await pool.query(
      `INSERT INTO depoimentos (nome_cliente, foto_url, nota, comentario, aprovado)
       VALUES ($1, $2, $3, $4, FALSE)
       RETURNING *`,
      [req.user.nome, foto_url || null, nota, comentario]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Erro ao salvar o depoimento." });
  }
});

export default router;
