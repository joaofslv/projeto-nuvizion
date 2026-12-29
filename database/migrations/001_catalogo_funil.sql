BEGIN;

CREATE TABLE produtos (
    id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    categoria_id INTEGER NOT NULL REFERENCES categorias(id),
    nome VARCHAR(100) NOT NULL,
    descricao TEXT,
    imagem_url TEXT,
    preco_indicativo NUMERIC(12,2) CHECK (preco_indicativo >= 0),
    ativo BOOLEAN NOT NULL DEFAULT TRUE,
    UNIQUE (categoria_id, nome),
    UNIQUE (id, categoria_id)
);

-- Preserva os IDs e a associação dos modelos e pedidos anteriores.
INSERT INTO produtos (categoria_id, nome, ativo)
SELECT id, nome, ativo FROM categorias;

ALTER TABLE modelos ADD COLUMN produto_id INTEGER;
ALTER TABLE solicitacoes ADD COLUMN produto_id INTEGER;

UPDATE modelos m SET produto_id = p.id
FROM produtos p WHERE p.categoria_id = m.categoria_id;

UPDATE solicitacoes s SET produto_id = p.id
FROM produtos p WHERE p.categoria_id = s.categoria_id;

ALTER TABLE modelos
    ALTER COLUMN produto_id SET NOT NULL,
    DROP CONSTRAINT modelos_categoria_id_nome_key,
    ADD UNIQUE (produto_id, nome),
    ADD UNIQUE (id, produto_id),
    ADD FOREIGN KEY (produto_id, categoria_id) REFERENCES produtos(id, categoria_id),
    ADD COLUMN imagem_url TEXT;

ALTER TABLE solicitacoes
    ALTER COLUMN produto_id SET NOT NULL,
    ADD UNIQUE (id, produto_id),
    ADD FOREIGN KEY (produto_id, categoria_id) REFERENCES produtos(id, categoria_id),
    ADD FOREIGN KEY (modelo_id, produto_id) REFERENCES modelos(id, produto_id);

CREATE TABLE perguntas (
    id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    produto_id INTEGER NOT NULL REFERENCES produtos(id),
    enunciado TEXT NOT NULL,
    tipo VARCHAR(20) NOT NULL CHECK (tipo IN ('texto', 'numero', 'data', 'escolha')),
    ordem INTEGER NOT NULL CHECK (ordem > 0),
    obrigatoria BOOLEAN NOT NULL DEFAULT TRUE,
    ativo BOOLEAN NOT NULL DEFAULT TRUE,
    -- NULL indica uma pergunta sem condição.
    exibir_se_alternativa_id INTEGER,
    UNIQUE (id, produto_id),
    UNIQUE (produto_id, ordem)
);

CREATE TABLE alternativas (
    id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    produto_id INTEGER NOT NULL,
    pergunta_id INTEGER NOT NULL,
    rotulo VARCHAR(200) NOT NULL,
    imagem_url TEXT,
    ordem INTEGER NOT NULL CHECK (ordem > 0),
    ativo BOOLEAN NOT NULL DEFAULT TRUE,
    FOREIGN KEY (pergunta_id, produto_id) REFERENCES perguntas(id, produto_id),
    UNIQUE (pergunta_id, ordem),
    UNIQUE (id, produto_id),
    UNIQUE (id, pergunta_id)
);

ALTER TABLE perguntas ADD FOREIGN KEY (exibir_se_alternativa_id, produto_id)
    REFERENCES alternativas(id, produto_id);

CREATE TABLE respostas (
    solicitacao_id INTEGER NOT NULL,
    produto_id INTEGER NOT NULL,
    pergunta_id INTEGER NOT NULL,
    alternativa_id INTEGER,
    valor TEXT CHECK (btrim(valor) <> ''),
    PRIMARY KEY (solicitacao_id, pergunta_id),
    FOREIGN KEY (solicitacao_id, produto_id) REFERENCES solicitacoes(id, produto_id) ON DELETE CASCADE,
    FOREIGN KEY (pergunta_id, produto_id) REFERENCES perguntas(id, produto_id),
    FOREIGN KEY (alternativa_id, pergunta_id) REFERENCES alternativas(id, pergunta_id),
    CHECK (num_nonnulls(alternativa_id, valor) = 1)
);

CREATE TABLE administradores (
    id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    email VARCHAR(254) NOT NULL,
    senha_hash TEXT NOT NULL,
    ativo BOOLEAN NOT NULL DEFAULT TRUE,
    criado_em TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE UNIQUE INDEX administradores_email_unico ON administradores (lower(email));

COMMIT;
