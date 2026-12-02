import 'dotenv/config';

const producao = process.env.NODE_ENV === 'production';

if (producao && !process.env.JWT_SECRET) {
  throw new Error('Defina JWT_SECRET nas variáveis de ambiente em produção.');
}

export const config = {
  producao,
  port: Number(process.env.PORT) || 3000,
  databaseUrl: process.env.DATABASE_URL,
  jwtSecret: process.env.JWT_SECRET || 'segredo-apenas-para-desenvolvimento',
  corsOrigins: (process.env.CORS_ORIGIN || 'http://localhost:5173')
    .split(',')
    .map((o) => o.trim().replace(/\/$/, ''))
    .filter(Boolean),
  admin: {
    nome: process.env.ADMIN_NOME || 'Administradora',
    email: (process.env.ADMIN_EMAIL || 'admin@cheshire.com').toLowerCase(),
    senha: process.env.ADMIN_SENHA || 'admin123',
  },
  awesomeApiToken: process.env.AWESOMEAPI_TOKEN || '',
  freteFixo: 25,
  freteGratisAcima: 350,
  limiteQuantidade: 10,
};
