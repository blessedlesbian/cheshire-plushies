import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import pool from "../db.js";

const router = Router();

function generateToken(user) {
  return jwt.sign(
    { userId: user.id, nome: user.nome, email: user.email },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );
}

router.post("/registrar", async (req, res) => {
  const { nome, email, senha, telefone, cidade } = req.body;

  if (!nome || !email || !senha) {
    return res.status(400).json({ error: "Nome, email e senha são obrigatórios." });
  }
  if (senha.length < 6) {
    return res.status(400).json({ error: "A senha deve ter ao menos 6 caracteres." });
  }

  try {
    const existente = await pool.query("SELECT id FROM usuarios WHERE email = $1", [email]);
    if (existente.rows.length > 0) {
      return res.status(409).json({ error: "Já existe uma conta com esse email." });
    }

    const senhaHash = await bcrypt.hash(senha, 10);
    const result = await pool.query(
      `INSERT INTO usuarios (nome, email, senha_hash, telefone, cidade)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, nome, email`,
      [nome, email, senhaHash, telefone || null, cidade || null]
    );

    const usuario = result.rows[0];
    res.status(201).json({ usuario, token: generateToken(usuario) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Erro ao criar a conta." });
  }
});

router.post("/login", async (req, res) => {
  const { email, senha } = req.body;
  if (!email || !senha) {
    return res.status(400).json({ error: "Email e senha são obrigatórios." });
  }

  try {
    const result = await pool.query(
      "SELECT id, nome, email, senha_hash FROM usuarios WHERE email = $1",
      [email]
    );
    const usuario = result.rows[0];
    if (!usuario || !(await bcrypt.compare(senha, usuario.senha_hash))) {
      return res.status(401).json({ error: "Email ou senha inválidos." });
    }

    res.json({
      usuario: { id: usuario.id, nome: usuario.nome, email: usuario.email },
      token: generateToken(usuario),
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Erro ao fazer login." });
  }
});

export default router;
