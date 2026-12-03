import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import pg from 'pg';
import bcrypt from 'bcryptjs';
import { config } from './config.js';
import { produtosIniciais } from './seed.js';

pg.types.setTypeParser(1700, (v) => parseFloat(v));
pg.types.setTypeParser(20, (v) => parseInt(v, 10));

if (!config.databaseUrl) {
  throw new Error('Defina DATABASE_URL (veja backend/.env.example).');
}

const local = /localhost|127\.0\.0\.1|\/tmp\//.test(config.databaseUrl);

export const pool = new pg.Pool({
  connectionString: config.databaseUrl,
  ssl: local ? false : { rejectUnauthorized: false },
  max: 10,
});

export const query = (texto, params) => pool.query(texto, params);

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export async function iniciarBanco() {
  const schema = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');
  await pool.query(schema);
  await pool.query('ALTER TABLE produtos ALTER COLUMN imagem TYPE TEXT');

  const { rowCount } = await pool.query('SELECT 1 FROM usuarios WHERE email = $1', [config.admin.email]);
  if (rowCount === 0) {
    const hash = await bcrypt.hash(config.admin.senha, 10);
    await pool.query(
      "INSERT INTO usuarios (nome, email, senha_hash, role) VALUES ($1, $2, $3, 'admin')",
      [config.admin.nome, config.admin.email, hash]
    );
  }

  const { rows } = await pool.query('SELECT COUNT(*) AS total FROM produtos');
  if (rows[0].total === 0) {
    for (const p of produtosIniciais) {
      await pool.query(
        `INSERT INTO produtos
          (nome, descricao, categoria, preco, disponibilidade, badge, badge_cor, imagem, ano, valor_usd, destaque)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)`,
        [p.nome, p.descricao, p.categoria, p.preco, p.disponibilidade, p.badge, p.badge_cor,
         p.imagem, p.ano, p.valor_usd, p.destaque]
      );
    }
  }
}
