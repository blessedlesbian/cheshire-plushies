import { Router } from 'express';
import bcrypt from 'bcryptjs';
import rateLimit from 'express-rate-limit';
import { query } from '../db.js';
import { ErroHttp } from '../errors.js';
import { autenticar, gerarToken } from '../middleware/auth.js';

const router = Router();
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const limiteAuth = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  skip: () => process.env.NODE_ENV === 'test',
  message: { erro: 'Muitas tentativas. Aguarde alguns minutos e tente novamente.' },
});

router.post('/register', limiteAuth, async (req, res) => {
  const nome = String(req.body?.nome ?? '').trim();
  const email = String(req.body?.email ?? '').trim().toLowerCase();
  const senha = String(req.body?.senha ?? '');

  const detalhes = {};
  if (nome.length < 2 || nome.length > 100) detalhes.nome = 'Nome deve ter entre 2 e 100 caracteres.';
  if (!EMAIL_REGEX.test(email) || email.length > 150) detalhes.email = 'Digite um e-mail válido.';
  if (senha.length < 6 || senha.length > 100) detalhes.senha = 'A senha deve ter pelo menos 6 caracteres.';
  if (Object.keys(detalhes).length) throw new ErroHttp(400, 'Dados inválidos.', detalhes);

  const senhaHash = await bcrypt.hash(senha, 10);

  let rows;
  try {
    ({ rows } = await query(
      `INSERT INTO usuarios (nome, email, senha_hash, role)
       VALUES ($1, $2, $3, 'cliente')
       RETURNING id, nome, email, role`,
      [nome, email, senhaHash]
    ));
  } catch (erro) {
    if (erro?.code === '23505') throw new ErroHttp(409, 'Este e-mail já está cadastrado.');
    throw erro;
  }

  const usuario = rows[0];
  res.status(201).json({ token: gerarToken(usuario), usuario });
});

router.post('/login', limiteAuth, async (req, res) => {
  const email = String(req.body?.email ?? '').trim().toLowerCase();
  const senha = String(req.body?.senha ?? '');

  if (!email || !senha) {
    throw new ErroHttp(400, 'Informe e-mail e senha.');
  }

  const { rows } = await query(
    'SELECT id, nome, email, senha_hash, role FROM usuarios WHERE email = $1',
    [email]
  );
  const encontrado = rows[0];
  if (!encontrado) throw new ErroHttp(401, 'E-mail ou senha inválidos.');

  const confere = await bcrypt.compare(senha, encontrado.senha_hash);
  if (!confere) throw new ErroHttp(401, 'E-mail ou senha inválidos.');

  const usuario = {
    id: encontrado.id,
    nome: encontrado.nome,
    email: encontrado.email,
    role: encontrado.role,
  };
  res.json({ token: gerarToken(usuario), usuario });
});

router.get('/me', autenticar, async (req, res) => {
  const { rows } = await query(
    'SELECT id, nome, email, role FROM usuarios WHERE id = $1',
    [req.usuario.id]
  );
  if (!rows[0]) throw new ErroHttp(401, 'Sessão inválida.');
  res.json({ usuario: rows[0] });
});

export default router;
