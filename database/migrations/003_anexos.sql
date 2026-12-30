CREATE TABLE IF NOT EXISTS anexos (
    id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    solicitacao_id INTEGER NOT NULL REFERENCES solicitacoes(id) ON DELETE CASCADE,
    nome TEXT NOT NULL,
    tipo TEXT NOT NULL CHECK (tipo IN ('image/jpeg','image/png','image/webp')),
    original BYTEA NOT NULL CHECK (octet_length(original) BETWEEN 1 AND 5242880),
    miniatura BYTEA NOT NULL
);
CREATE INDEX IF NOT EXISTS anexos_pedido ON anexos(solicitacao_id);
