BEGIN;
CREATE TABLE configuracao (
 id integer PRIMARY KEY CHECK(id=1),
 whatsapp varchar(15) NOT NULL DEFAULT '',
 instagram varchar(30) NOT NULL DEFAULT ''
);
INSERT INTO configuracao(id) VALUES(1);
CREATE TABLE sugestoes (
 id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
 produto_id integer NOT NULL REFERENCES produtos,
 nome varchar(150) NOT NULL,
 finalidade text, estilo text, orcamento text, imagem_url text,
 ativo boolean NOT NULL DEFAULT true
);
ALTER TABLE solicitacoes ADD COLUMN resumo text, ADD COLUMN sessao uuid;
CREATE TABLE eventos (
 sessao uuid NOT NULL, etapa integer NOT NULL CHECK(etapa BETWEEN 1 AND 7),
 criado_em timestamptz NOT NULL DEFAULT now(), PRIMARY KEY(sessao,etapa)
);
CREATE UNIQUE INDEX pedido_unico ON solicitacoes(sessao);
DO $$
DECLARE p RECORD; item text; q int; pos int; op text;
BEGIN
 FOR p IN SELECT id,nome FROM produtos LOOP
 pos:=0;
 FOREACH item IN ARRAY CASE p.nome
 WHEN 'Canecas' THEN ARRAY['Capacidade|250 ml|325 ml|450 ml','Cor','Estampa|Frente|Dois lados|Panorâmica']
 WHEN 'Garrafas' THEN ARRAY['Capacidade|500 ml|750 ml|1 litro','Material|Inox|Plástico|Vidro','Cor','Gravação']
 WHEN 'Camisetas' THEN ARRAY['Tecido|Algodão|Poliéster','Tamanho|P|M|G|GG|Outro','Cor','Posição da estampa|Peito|Costas|Frente e costas']
 ELSE ARRAY['Dimensões em cm','Material|PLA|PETG|Resina','Cor','Referência ou nome do arquivo 3D'] END LOOP
 pos:=pos+1;
 INSERT INTO perguntas(produto_id,enunciado,tipo,ordem,obrigatoria)
 VALUES(p.id,split_part(item,'|',1),CASE WHEN strpos(item,'|')>0 THEN 'escolha' ELSE 'texto' END,pos,false) RETURNING id INTO q;
 INSERT INTO alternativas(produto_id,pergunta_id,rotulo,ordem)
 SELECT p.id,q,v,i-1 FROM unnest(string_to_array(item,'|')) WITH ORDINALITY AS a(v,i) WHERE i>1;
 END LOOP;
 INSERT INTO sugestoes(produto_id,nome,estilo) VALUES
 (p.id,'Iniciais em alto contraste','Minimalista'),(p.id,'Sol e ondas em tons quentes','Colorido'),(p.id,'Nome com flores do campo','Botânico');
 END LOOP;
END $$;
COMMIT;
