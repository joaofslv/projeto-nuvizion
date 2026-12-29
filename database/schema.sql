CREATE TABLE categorias (
    id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nome VARCHAR(100) NOT NULL UNIQUE,
    descricao VARCHAR(255),
    ativo BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE modelos (
    id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    categoria_id INTEGER NOT NULL REFERENCES categorias(id),
    nome VARCHAR(100) NOT NULL,
    ativo BOOLEAN NOT NULL DEFAULT TRUE,

    UNIQUE (categoria_id, nome),
    UNIQUE (id, categoria_id)
);

CREATE TABLE solicitacoes (
    id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    categoria_id INTEGER NOT NULL REFERENCES categorias(id),
    modelo_id INTEGER,
    finalidade VARCHAR(100) NOT NULL,
    tipo_arte VARCHAR(100),
    descricao TEXT,
    detalhes TEXT,
    quantidade INTEGER NOT NULL CHECK (quantidade > 0),
    orcamento VARCHAR(100),
    prazo DATE,
    status VARCHAR(30) NOT NULL DEFAULT 'pendente',
    criado_em TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (modelo_id, categoria_id)
        REFERENCES modelos(id, categoria_id)
);

-- Instalação nova com psql. Em bancos com as três tabelas acima,
-- execute somente a migração abaixo, uma única vez.
\ir migrations/001_catalogo_funil.sql
