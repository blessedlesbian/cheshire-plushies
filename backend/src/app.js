import express from 'express';
import cors from 'cors';
import { config } from './config.js';
import { ErroHttp } from './errors.js';
import authRoutes from './routes/auth.js';
import produtosRoutes from './routes/produtos.js';
import carrinhoRoutes from './routes/carrinho.js';
import pedidosRoutes from './routes/pedidos.js';
import contatoRoutes from './routes/contato.js';
import externoRoutes from './routes/externo.js';

export function criarApp() {
  const app = express();

  app.set('trust proxy', 1);
  app.use(
    cors({
      origin(origem, cb) {
        if (!origem || config.corsOrigins.includes(origem.replace(/\/$/, ''))) return cb(null, true);
        cb(null, false);
      },
    })
  );
  app.use(express.json({ limit: '2mb' }));

  app.get('/', (_req, res) => res.json({ nome: "Cheshire's Plushies API", status: 'ok' }));
  app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));

  app.use('/api/auth', authRoutes);
  app.use('/api/produtos', produtosRoutes);
  app.use('/api/carrinho', carrinhoRoutes);
  app.use('/api/pedidos', pedidosRoutes);
  app.use('/api/contato', contatoRoutes);
  app.use('/api', externoRoutes);

  app.use((_req, _res, next) => next(new ErroHttp(404, 'Rota não encontrada.')));

  app.use((erro, _req, res, _next) => {
    if (erro instanceof ErroHttp) {
      return res.status(erro.status).json({ erro: erro.message, detalhes: erro.detalhes });
    }
    if (erro?.type === 'entity.parse.failed') {
      return res.status(400).json({ erro: 'JSON inválido.' });
    }
    if (erro?.type === 'entity.too.large') {
      return res.status(413).json({ erro: 'Arquivo muito grande. Escolha uma imagem menor.' });
    }
    console.error(erro);
    res.status(500).json({ erro: 'Erro interno do servidor.' });
  });

  return app;
}
