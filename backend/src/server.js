import { config } from './config.js';
import { iniciarBanco } from './db.js';
import { criarApp } from './app.js';

await iniciarBanco();
criarApp().listen(config.port, () => {
  console.log(`API rodando na porta ${config.port}`);
});
