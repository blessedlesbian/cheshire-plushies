import { Router } from 'express';
import { query } from '../db.js';
import { ErroHttp } from '../errors.js';
import { autenticar, autenticarOpcional, exigirAdmin } from '../middleware/auth.js';

const router = Router();
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

router.post('/', autenticarOpcional, async (req, res) => {
  const b = req.body ?? {};
  const nome = String(b.nome ?? '').trim();
  const email = String(b.email ?? '').trim();
  const telefone = String(b.telefone ?? '').trim();
  const cidade = String(b.cidade ?? '').trim();
  const categoria = String(b.categoria ?? '').trim();
  const faixaPreco = String(b.faixa_preco ?? '').trim();
  const mensagem = String(b.mensagem ?? '').trim();

  const detalhes = {};
  if (!nome) detalhes.nome = 'Nome é obrigatório.';
  if (!email) detalhes.email = 'E-mail é obrigatório.';
  else if (!EMAIL_REGEX.test(email)) detalhes.email = 'Digite um e-mail válido.';
  if (!cidade) detalhes.cidade = 'Cidade é obrigatória.';
  if (!categoria) detalhes.categoria = 'Selecione uma categoria.';
  if (!faixaPreco) detalhes.faixa_preco = 'Selecione uma faixa de preço.';
  if (!mensagem) detalhes.mensagem = 'Mensagem é obrigatória.';
  if (Object.keys(detalhes).length) throw new ErroHttp(400, 'Dados inválidos.', detalhes);

  const { rows } = await query(
    `INSERT INTO mensagens_contato
      (usuario_id, nome, email, telefone, cidade, categoria, faixa_preco, mensagem, novidades)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING id, criado_em`,
    [req.usuario?.id ?? null, nome, email, telefone || null, cidade, categoria, faixaPreco, mensagem, Boolean(b.novidades)]
  );
  res.status(201).json(rows[0]);
});

router.get('/', autenticar, exigirAdmin, async (_req, res) => {
  const { rows } = await query('SELECT * FROM mensagens_contato ORDER BY criado_em DESC, id DESC');
  res.json(rows);
});

router.delete('/:id', autenticar, exigirAdmin, async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) throw new ErroHttp(400, 'ID inválido.');
  const { rowCount } = await query('DELETE FROM mensagens_contato WHERE id = $1', [id]);
  if (!rowCount) throw new ErroHttp(404, 'Mensagem não encontrada.');
  res.status(204).end();
});

export default router;
