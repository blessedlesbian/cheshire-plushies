import { Router } from 'express';
import { query } from '../db.js';
import { obterCotacao } from '../services/cotacao.js';
import { consultarCep } from '../services/cep.js';
import { ErroHttp } from '../errors.js';

const router = Router();

router.get('/cotacao', async (_req, res) => {
  res.json(await obterCotacao());
});

router.get('/cep/:cep', async (req, res) => {
  const endereco = await consultarCep(req.params.cep);
  if (!endereco) throw new ErroHttp(503, 'Serviço de CEP indisponível no momento.');
  res.json(endereco);
});

router.get('/ranking', async (_req, res) => {
  const [{ rows }, cotacao] = await Promise.all([
    query(
      `SELECT id, nome, descricao, imagem, ano, valor_usd
         FROM produtos WHERE valor_usd IS NOT NULL ORDER BY valor_usd DESC, id`
    ),
    obterCotacao(),
  ]);
  const itens = rows.map((p, i) => ({
    posicao: i + 1,
    ...p,
    valor_brl: Math.round(p.valor_usd * cotacao.valor * 100) / 100,
  }));
  res.json({ cotacao, itens });
});

export default router;
