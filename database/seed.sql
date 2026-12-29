BEGIN;

INSERT INTO categorias (nome, descricao)
VALUES
    ('Canecas', 'Canecas personalizadas'),
    ('Garrafas', 'Garrafas personalizadas'),
    ('Camisetas', 'Camisetas personalizadas'),
    ('Impressões 3D', 'Peças personalizadas em 3D')
ON CONFLICT (nome) DO NOTHING;

INSERT INTO produtos (categoria_id, nome, ativo)
SELECT id, nome, ativo FROM categorias
WHERE nome IN ('Canecas', 'Garrafas', 'Camisetas', 'Impressões 3D')
ON CONFLICT (categoria_id, nome) DO NOTHING;

INSERT INTO modelos (categoria_id, produto_id, nome)
SELECT c.id, p.id, m.nome
FROM categorias c
JOIN produtos p ON p.categoria_id = c.id AND p.nome = c.nome
JOIN (
    VALUES
        ('Canecas', 'Caneca branca'),
        ('Canecas', 'Caneca mágica'),
        ('Canecas', 'Caneca colorida'),

        ('Garrafas', 'Garrafa térmica'),
        ('Garrafas', 'Garrafa inox'),
        ('Garrafas', 'Squeeze'),

        ('Camisetas', 'Camiseta de algodão'),
        ('Camisetas', 'Camiseta de poliéster'),

        ('Impressões 3D', 'Chaveiro'),
        ('Impressões 3D', 'Miniatura'),
        ('Impressões 3D', 'Peça decorativa'),
        ('Impressões 3D', 'Peça funcional')
) AS m(categoria, nome)
ON c.nome = m.categoria
ON CONFLICT (produto_id, nome) DO NOTHING;

COMMIT;
