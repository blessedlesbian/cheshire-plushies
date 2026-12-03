# Cheshire's Plushies

Aplicação web Full Stack de uma loja online de pelúcias colecionáveis e edições limitadas, desenvolvida com React, Node.js/Express e PostgreSQL.

- **Frontend:** https://cheshireplushies.vercel.app
- **API:** https://cheshire-plushies.onrender.com

## Integrante

- Pedro Machado Nunes

## Descrição

A Cheshire's Plushies é uma loja voltada para colecionadores de pelúcias raras (FNAF, Sanrio, TouHou, Disney, entre outras). O sistema permite:

- navegar pelo catálogo com filtros por categoria, faixa de preço, disponibilidade e busca;
- consultar o ranking das pelúcias mais valorizadas com conversão de dólar para real em tempo real;
- criar conta, fazer login e manter o carrinho salvo por usuário;
- consultar endereço por CEP via ViaCEP e finalizar pedidos;
- enviar mensagens pelo formulário de contato;
- gerenciar produtos (cadastro, edição e exclusão) e ler/excluir mensagens no painel administrativo.

## Tecnologias

- **Frontend:** React 18, Vite, React Router, SweetAlert2, CSS
- **Backend:** Node.js 20+, Express 5, `pg`, `jsonwebtoken`, `bcryptjs`, `express-rate-limit`, `cors`
- **Banco de dados:** PostgreSQL (Neon em produção)
- **APIs externas:** AwesomeAPI (cotação USD-BRL, com reserva em Open ER-API) e ViaCEP (consulta de endereço por CEP)
- **Deploy:** Vercel (frontend), Render (backend) e Neon (banco de dados)

## Estrutura

```text
├── backend/
│   ├── src/
│   │   ├── middleware/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── app.js
│   │   ├── config.js
│   │   ├── db.js
│   │   ├── errors.js
│   │   ├── schema.sql
│   │   ├── seed.js
│   │   └── server.js
│   └── test/
├── frontend/
│   ├── public/
│   └── src/
│       ├── components/
│       ├── context/
│       ├── pages/
│       └── styles/
└── render.yaml
```

## Como executar localmente

Pré-requisitos: Node.js 20+ e PostgreSQL (local ou no Neon).

### Backend

```bash
cd backend
npm install
cp .env.example .env
npm start
```

Configure `DATABASE_URL` e `JWT_SECRET` no `.env`. Na primeira execução, as tabelas, os produtos iniciais e a conta de administrador são criados automaticamente.

### Frontend

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Defina `VITE_API_URL=http://localhost:3000` no `.env` do frontend e acesse `http://localhost:5173`.

### Acesso administrativo padrão (ambiente local)

- **E-mail:** `admin@cheshire.com`
- **Senha:** `admin123`

Em produção, configure `ADMIN_EMAIL` e `ADMIN_SENHA` nas variáveis de ambiente do servidor.

### Testes do backend

Execute usando um banco PostgreSQL separado para testes (as tabelas são recriadas):

```bash
cd backend
DATABASE_URL=postgresql://usuario:senha@localhost:5432/cheshire_test npm test
```

## Endpoints da API

| Método | Rota | Acesso |
|---|---|---|
| POST | `/api/auth/register` | Público |
| POST | `/api/auth/login` | Público |
| GET | `/api/auth/me` | Autenticado |
| GET | `/api/produtos` | Público |
| GET | `/api/produtos/:id` | Público |
| POST / PUT / DELETE | `/api/produtos[/:id]` | Admin |
| GET / POST / PUT / DELETE | `/api/carrinho[/:produtoId]` | Autenticado |
| GET / POST | `/api/pedidos` | Autenticado |
| POST | `/api/contato` | Público |
| GET / DELETE | `/api/contato[/:id]` | Admin |
| GET | `/api/cotacao` | Público |
| GET | `/api/cep/:cep` | Público |
| GET | `/api/ranking` | Público |
