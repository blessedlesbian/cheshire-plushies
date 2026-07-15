# Cheshire's Plushies 🐾

Loja online de pelúcias colecionáveis (FNAF, Sanrio, TouHou e outros), com
catálogo, carrinho, ranking de raridade, depoimentos e formulário de
contato — agora ligada a um backend real (API REST) e um banco PostgreSQL.

## Descrição do projeto

O site começou como um front estático (HTML/CSS/JS) com dados fixos no
código. Nessa etapa, ele foi conectado a uma API REST própria: os produtos,
depoimentos, equipe e ranking agora vêm do banco de dados, o formulário de
contato grava as mensagens de verdade, e existe login, cadastro, carrinho
persistente e finalização de pedido de verdade.

## Tecnologias utilizadas

**Frontend:** HTML, CSS, JavaScript (jQuery), AOS, Swiper, SweetAlert2 —
comunicação com o backend via `fetch` (arquivo `js/api.js`).

**Backend:** Node.js + Express (API REST), JWT (`jsonwebtoken`) para
autenticação, `bcryptjs` para hash de senha.

**Banco de dados:** PostgreSQL.

## Estrutura do repositório

```
cheshires_plushies/
├── backend/                 # API REST (Node/Express)
│   └── src/
│       ├── routes/          # auth, produtos, categorias, depoimentos,
│       │                      equipe, contato, carrinho, pedidos
│       └── middleware/      # autenticação JWT
├── database/
│   └── schema.sql           # tabelas + dados iniciais (produtos, equipe, depoimentos)
├── js/
│   ├── api.js                # ponto único de comunicação com a API
│   ├── main.js                # menu, AOS, estado de login no menu
│   └── pages/                 # um arquivo por página (catalogo.js, carrinho.js, etc.)
├── login.html / cadastro.html # páginas novas de autenticação
└── *.html                     # páginas do site (agora consumindo a API)
```

## API REST — endpoints

| Método | Rota                    | Autenticado | Descrição |
|--------|--------------------------|:-----------:|-----------|
| POST   | `/api/auth/registrar`    |             | Cria conta |
| POST   | `/api/auth/login`        |             | Login (retorna JWT) |
| GET    | `/api/produtos`          |             | Lista produtos (filtros: `categoria`, `preco`, `disponibilidade`, `busca`, `ordenar=rank`) |
| GET    | `/api/produtos/:id`      |             | Detalhe de um produto |
| GET    | `/api/categorias`        |             | Lista categorias |
| GET    | `/api/depoimentos`       |             | Depoimentos aprovados |
| POST   | `/api/depoimentos`       | ✅          | Cliente logado envia uma avaliação |
| GET    | `/api/equipe`            |             | Membros da equipe |
| POST   | `/api/contato`           |             | Salva mensagem do formulário |
| GET/POST/PUT/DELETE | `/api/carrinho` | ✅          | Carrinho do usuário logado |
| POST   | `/api/pedidos`           | ✅          | Finaliza a compra (checkout) |
| GET    | `/api/pedidos`           | ✅          | Histórico de pedidos |

## Instruções para execução local

### 1. Banco de dados
Crie um banco PostgreSQL (local ou gratuito no [Neon](https://neon.tech)) e
rode `database/schema.sql` nele.

### 2. Backend
```bash
cd backend
cp .env.example .env
# edite o .env com sua DATABASE_URL e um JWT_SECRET
npm install
npm run dev
```
API disponível em `http://localhost:4000`.

### 3. Frontend
O frontend é estático — não precisa de build. Basta abrir os arquivos
`.html` com um servidor local (ex: extensão **Live Server** do VS Code, ou
`npx serve .` dentro da pasta do projeto), com o backend rodando em
paralelo.

Por padrão, `js/api.js` aponta para `http://localhost:4000/api`. Se o
backend estiver em outro endereço, edite a constante `API_URL` no topo
desse arquivo.

> **Importante:** login, cadastro, carrinho, checkout e envio de avaliação
> exigem que o backend esteja rodando. Catálogo, ranking, depoimentos,
> equipe e contato também dependem da API — se o backend estiver
> desligado, essas seções mostram uma mensagem de erro amigável em vez de
> travar a página.

## Deploy (hospedagem gratuita)

| Camada    | Serviço |
|-----------|---------|
| Banco     | [Neon](https://neon.tech) |
| Backend   | [Render](https://render.com) |
| Frontend  | [Vercel](https://vercel.com) ou [Netlify](https://netlify.com) (hospedagem estática) |

Depois do deploy do backend, atualize `API_URL` em `js/api.js` para a URL
pública do Render, e `FRONTEND_URL` nas variáveis de ambiente do backend
para a URL pública do frontend (necessário para o CORS funcionar).

## Integrantes

- [Nome do integrante 1]
- [Nome do integrante 2]
