CREATE TABLE IF NOT EXISTS usuarios (
  id          SERIAL PRIMARY KEY,
  nome        VARCHAR(100) NOT NULL,
  email       VARCHAR(150) NOT NULL UNIQUE,
  senha_hash  TEXT NOT NULL,
  role        VARCHAR(10) NOT NULL DEFAULT 'cliente' CHECK (role IN ('cliente', 'admin')),
  criado_em   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS produtos (
  id               SERIAL PRIMARY KEY,
  nome             VARCHAR(150) NOT NULL,
  descricao        TEXT NOT NULL DEFAULT '',
  categoria        VARCHAR(20) NOT NULL CHECK (categoria IN ('fnaf', 'sanrio', 'touhou', 'disney', 'outros')),
  preco            NUMERIC(10, 2) NOT NULL CHECK (preco >= 0),
  disponibilidade  VARCHAR(12) NOT NULL DEFAULT 'disponivel' CHECK (disponibilidade IN ('disponivel', 'esgotado', 'pre-venda')),
  badge            VARCHAR(30) NOT NULL DEFAULT '',
  badge_cor        VARCHAR(10) NOT NULL DEFAULT 'roxo' CHECK (badge_cor IN ('roxo', 'rosa', 'dourado')),
  imagem           VARCHAR(300) NOT NULL,
  ano              INTEGER,
  valor_usd        NUMERIC(10, 2) CHECK (valor_usd IS NULL OR valor_usd >= 0),
  destaque         BOOLEAN NOT NULL DEFAULT FALSE,
  criado_em        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS carrinho_itens (
  id          SERIAL PRIMARY KEY,
  usuario_id  INTEGER NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  produto_id  INTEGER NOT NULL REFERENCES produtos(id) ON DELETE CASCADE,
  quantidade  INTEGER NOT NULL CHECK (quantidade > 0),
  UNIQUE (usuario_id, produto_id)
);

CREATE TABLE IF NOT EXISTS pedidos (
  id          SERIAL PRIMARY KEY,
  usuario_id  INTEGER NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  subtotal    NUMERIC(10, 2) NOT NULL,
  frete       NUMERIC(10, 2) NOT NULL,
  total       NUMERIC(10, 2) NOT NULL,
  cep         VARCHAR(8) NOT NULL,
  endereco    TEXT,
  criado_em   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS pedido_itens (
  id          SERIAL PRIMARY KEY,
  pedido_id   INTEGER NOT NULL REFERENCES pedidos(id) ON DELETE CASCADE,
  produto_id  INTEGER,
  nome        VARCHAR(150) NOT NULL,
  preco       NUMERIC(10, 2) NOT NULL,
  quantidade  INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS mensagens_contato (
  id           SERIAL PRIMARY KEY,
  usuario_id   INTEGER REFERENCES usuarios(id) ON DELETE SET NULL,
  nome         VARCHAR(100) NOT NULL,
  email        VARCHAR(150) NOT NULL,
  telefone     VARCHAR(30),
  cidade       VARCHAR(100) NOT NULL,
  categoria    VARCHAR(20) NOT NULL,
  faixa_preco  VARCHAR(20) NOT NULL,
  mensagem     TEXT NOT NULL,
  novidades    BOOLEAN NOT NULL DEFAULT FALSE,
  criado_em    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_produtos_categoria ON produtos (categoria);
CREATE INDEX IF NOT EXISTS idx_carrinho_usuario ON carrinho_itens (usuario_id);
CREATE INDEX IF NOT EXISTS idx_pedidos_usuario ON pedidos (usuario_id);
