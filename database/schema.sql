-- =========================================================
-- Cheshire's Plushies — Schema do banco de dados (PostgreSQL)
-- =========================================================
-- Cobre: catálogo de produtos, categorias, usuários/clientes,
-- carrinho, pedidos, depoimentos, mensagens de contato e equipe.
-- Baseado nas páginas: catalogo.html, carrinho.html, rank.html,
-- contato.html, sobre.html e index.html do site.

-- ---------------------------------------------------------
-- CATEGORIAS
-- ---------------------------------------------------------
CREATE TABLE IF NOT EXISTS categorias (
  id SERIAL PRIMARY KEY,
  slug VARCHAR(40) UNIQUE NOT NULL,   -- fnaf, sanrio, touhou, outros
  nome VARCHAR(80) NOT NULL
);

-- ---------------------------------------------------------
-- PRODUTOS
-- ---------------------------------------------------------
CREATE TABLE IF NOT EXISTS produtos (
  id SERIAL PRIMARY KEY,
  nome VARCHAR(160) NOT NULL,
  descricao TEXT,
  categoria_id INTEGER REFERENCES categorias(id),
  preco NUMERIC(10,2) NOT NULL,
  imagem_url TEXT,
  disponibilidade VARCHAR(20) NOT NULL DEFAULT 'disponivel'
    CHECK (disponibilidade IN ('disponivel', 'pre-venda', 'esgotado')),
  badge VARCHAR(30),                  -- Novo, Raro, Exclusivo, Popular, Esgotado
  -- campos usados na página de ranking (rank.html)
  ano_lancamento INTEGER,
  valor_mercado_usd NUMERIC(10,2),
  valor_mercado_brl NUMERIC(10,2),
  posicao_rank INTEGER,               -- ordem no ranking de raridade (opcional)
  created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_produtos_categoria ON produtos(categoria_id);
CREATE INDEX IF NOT EXISTS idx_produtos_nome ON produtos USING GIN (to_tsvector('portuguese', nome));

-- ---------------------------------------------------------
-- USUÁRIOS / CLIENTES (login)
-- ---------------------------------------------------------
CREATE TABLE IF NOT EXISTS usuarios (
  id SERIAL PRIMARY KEY,
  nome VARCHAR(120) NOT NULL,
  email VARCHAR(160) UNIQUE NOT NULL,
  senha_hash VARCHAR(255) NOT NULL,
  telefone VARCHAR(20),
  cidade VARCHAR(80),
  endereco TEXT,
  created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- ---------------------------------------------------------
-- CARRINHO (persistente por usuário — carrinho.html)
-- ---------------------------------------------------------
CREATE TABLE IF NOT EXISTS carrinho_itens (
  id SERIAL PRIMARY KEY,
  usuario_id INTEGER NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  produto_id INTEGER NOT NULL REFERENCES produtos(id) ON DELETE CASCADE,
  quantidade INTEGER NOT NULL DEFAULT 1 CHECK (quantidade > 0),
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  UNIQUE (usuario_id, produto_id)
);

-- ---------------------------------------------------------
-- PEDIDOS (checkout do carrinho)
-- ---------------------------------------------------------
CREATE TABLE IF NOT EXISTS pedidos (
  id SERIAL PRIMARY KEY,
  usuario_id INTEGER NOT NULL REFERENCES usuarios(id),
  status VARCHAR(20) NOT NULL DEFAULT 'pendente'
    CHECK (status IN ('pendente', 'pago', 'enviado', 'entregue', 'cancelado')),
  subtotal NUMERIC(10,2) NOT NULL,
  frete NUMERIC(10,2) NOT NULL DEFAULT 25.00,
  total NUMERIC(10,2) NOT NULL,
  endereco_entrega TEXT,
  created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS pedido_itens (
  id SERIAL PRIMARY KEY,
  pedido_id INTEGER NOT NULL REFERENCES pedidos(id) ON DELETE CASCADE,
  produto_id INTEGER NOT NULL REFERENCES produtos(id),
  quantidade INTEGER NOT NULL CHECK (quantidade > 0),
  preco_unitario NUMERIC(10,2) NOT NULL  -- "fotografia" do preço no momento da compra
);

-- ---------------------------------------------------------
-- DEPOIMENTOS (index.html — seção "O que nossos clientes dizem")
-- ---------------------------------------------------------
CREATE TABLE IF NOT EXISTS depoimentos (
  id SERIAL PRIMARY KEY,
  nome_cliente VARCHAR(120) NOT NULL,
  foto_url TEXT,
  nota INTEGER NOT NULL CHECK (nota BETWEEN 1 AND 5),
  comentario TEXT NOT NULL,
  aprovado BOOLEAN NOT NULL DEFAULT TRUE,  -- moderação antes de exibir no site
  created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- ---------------------------------------------------------
-- MENSAGENS DE CONTATO (contato.html)
-- ---------------------------------------------------------
CREATE TABLE IF NOT EXISTS mensagens_contato (
  id SERIAL PRIMARY KEY,
  nome VARCHAR(120) NOT NULL,
  email VARCHAR(160) NOT NULL,
  cidade VARCHAR(80) NOT NULL,
  categoria_interesse VARCHAR(40),
  faixa_preco VARCHAR(20),
  mensagem TEXT NOT NULL,
  respondido BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- ---------------------------------------------------------
-- EQUIPE (sobre.html — "Nossa Equipe")
-- ---------------------------------------------------------
CREATE TABLE IF NOT EXISTS equipe (
  id SERIAL PRIMARY KEY,
  nome VARCHAR(120) NOT NULL,
  cargo VARCHAR(80) NOT NULL,
  foto_url TEXT,
  bio TEXT,
  ordem INTEGER DEFAULT 0
);

-- =========================================================
-- DADOS INICIAIS (seed) — extraídos do próprio site,
-- só para já ter algo pra testar sem digitar tudo de novo.
-- =========================================================

INSERT INTO categorias (slug, nome) VALUES
  ('fnaf', 'Five Nights at Freddy''s'),
  ('sanrio', 'Sanrio'),
  ('touhou', 'TouHou'),
  ('outros', 'Outros')
ON CONFLICT (slug) DO NOTHING;

INSERT INTO produtos
  (nome, descricao, categoria_id, preco, imagem_url, disponibilidade, badge,
   ano_lancamento, valor_mercado_usd, valor_mercado_brl, posicao_rank)
VALUES
  ('Freddy Fazbear', 'Edição colecionável',
    (SELECT id FROM categorias WHERE slug = 'fnaf'), 150.50,
    'img/Produtos/Freddy 1.png', 'disponivel', 'Novo',
    2020, 65.00, 250.00, 4),

  ('Kuromi de Vestido Lilás', 'Pelúcia importada exclusiva',
    (SELECT id FROM categorias WHERE slug = 'sanrio'), 250.00,
    'img/Produtos/Kuromi 1.png', 'disponivel', 'Raro',
    2022, 75.00, 310.90, 2),

  ('TouHou - Fumo Hatsune Miku', 'Série especial numerada',
    (SELECT id FROM categorias WHERE slug = 'touhou'), 290.00,
    'img/Produtos/TouHou 1.png', 'pre-venda', 'Exclusivo',
    2021, 95.00, 489.90, 1),

  ('Gato Cheshire - Alice no País das Maravilhas', 'Um clássico da literatura',
    (SELECT id FROM categorias WHERE slug = 'outros'), 139.90,
    'img/Produtos/Cheshire 1.png', 'disponivel', 'Popular',
    2023, 40.00, 209.90, 5),

  ('TouHou - Fumo Reimu', 'Série especial esgotada',
    (SELECT id FROM categorias WHERE slug = 'touhou'), 300.00,
    'img/Produtos/TouHou 2.png', 'esgotado', 'Esgotado',
    2023, 65.00, 409.90, 3),

  ('Coelho Estrela', 'Coleção primavera limitada',
    (SELECT id FROM categorias WHERE slug = 'outros'), 110.00,
    'img/Produtos/Coelho Estrela 1.png', 'disponivel', 'Exclusivo',
    NULL, NULL, NULL, NULL);

INSERT INTO depoimentos (nome_cliente, foto_url, nota, comentario) VALUES
  ('Ana Lima', 'img/Clientes/cliente1.jpg', 5,
    'Fiquei apaixonada pelo Freddy! Embalagem incrível, chegou super rápido e a pelúcia é ainda mais linda pessoalmente.'),
  ('Carlos Mendes', 'img/Clientes/cliente2.jpg', 5,
    'Coleciono pelúcias há anos e nunca vi qualidade assim. A Cheshire''s é referência quando o assunto é raridade.'),
  ('Julia Ferreira', 'img/Clientes/cliente3.jpg', 5,
    'Atendimento humanizado de verdade! Me ajudaram a escolher a pelúcia perfeita de presente. Recomendo demais!');

INSERT INTO equipe (nome, cargo, foto_url, bio, ordem) VALUES
  ('Amanda Belmonte', 'Fundadora', 'img/Equipe/Amanda.png',
    'Colecionadora, estudante e apaixonada por pelúcias desde muito nova.', 1),
  ('Pedro Machado', 'Fundador', 'img/Equipe/Pedro.png',
    'Pedro sempre cheio de ideias e novidades de pelúcias para o nosso site.', 2),
  ('Inêx Xistente', 'Logística e Embalagens', 'img/Equipe/Inex.png',
    'É a pessoa responsável para que as suas adoradas pelúcias cheguem até você!', 3);
