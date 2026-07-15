import { Router } from "express";
import pool from "../db.js";

const router = Router();

// POST /api/contato -> salva a mensagem enviada pelo formulário de contato.html
router.post("/", async (req, res) => {
  const { nome, email, cidade, categoria, faixaPreco, mensagem } = req.body;

  if (!nome || !email || !cidade || !mensagem) {
    return res.status(400).json({ error: "Nome, email, cidade e mensagem são obrigatórios." });
  }

  try {
    const result = await pool.query(
      `INSERT INTO mensagens_contato (nome, email, cidade, categoria_interesse, faixa_preco, mensagem)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id, created_at`,
      [nome, email, cidade, categoria || null, faixaPreco || null, mensagem]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Erro ao enviar a mensagem." });
  }
});

export default router;
