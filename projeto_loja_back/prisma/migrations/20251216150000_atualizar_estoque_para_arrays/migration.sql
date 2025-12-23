-- AlterTable: Adicionar novas colunas como arrays
ALTER TABLE "estoques" ADD COLUMN IF NOT EXISTS "lojaIds" TEXT[] DEFAULT ARRAY[]::TEXT[];
ALTER TABLE "estoques" ADD COLUMN IF NOT EXISTS "cores" TEXT[] DEFAULT ARRAY[]::TEXT[];
ALTER TABLE "estoques" ADD COLUMN IF NOT EXISTS "tamanhos" TEXT[] DEFAULT ARRAY[]::TEXT[];

-- Migrar dados existentes das colunas antigas para as novas
-- Para cada estoque existente, converter lojaId, cor e tamanho para arrays
UPDATE "estoques" 
SET 
  "lojaIds" = ARRAY[CAST("lojaId" AS TEXT)],
  "cores" = ARRAY["cor"],
  "tamanhos" = ARRAY["tamanho"]
WHERE "lojaId" IS NOT NULL AND "cor" IS NOT NULL AND "tamanho" IS NOT NULL;

-- Consolidar estoques duplicados por produtoId antes de adicionar constraint unique
-- Agrupar por produtoId e criar um único estoque agregando todos os dados
DO $$
DECLARE
    produto_rec RECORD;
    estoque_ids INTEGER[];
    loja_ids_agregados TEXT[];
    cores_agregadas TEXT[];
    tamanhos_agregados TEXT[];
    quantidade_total INTEGER;
BEGIN
    -- Para cada produtoId único, consolidar todos os estoques
    FOR produto_rec IN 
        SELECT DISTINCT "produtoId" FROM "estoques"
    LOOP
        -- Coletar todos os dados dos estoques deste produto
        SELECT 
            ARRAY_AGG(id),
            ARRAY_AGG(DISTINCT unnest("lojaIds")),
            ARRAY_AGG(DISTINCT unnest("cores")),
            ARRAY_AGG(DISTINCT unnest("tamanhos")),
            SUM("quantidade")
        INTO 
            estoque_ids,
            loja_ids_agregados,
            cores_agregadas,
            tamanhos_agregados,
            quantidade_total
        FROM "estoques"
        WHERE "produtoId" = produto_rec."produtoId";

        -- Se houver mais de um estoque para este produto, consolidar
        IF array_length(estoque_ids, 1) > 1 THEN
            -- Manter o primeiro estoque e atualizar com dados agregados
            UPDATE "estoques"
            SET 
                "lojaIds" = loja_ids_agregados,
                "cores" = cores_agregadas,
                "tamanhos" = tamanhos_agregados,
                "quantidade" = quantidade_total
            WHERE id = estoque_ids[1];

            -- Deletar os outros estoques duplicados
            DELETE FROM "estoques"
            WHERE id = ANY(estoque_ids[2:array_length(estoque_ids, 1)]);
        END IF;
    END LOOP;
END $$;

-- Remover constraint antiga se existir
ALTER TABLE "estoques" DROP CONSTRAINT IF EXISTS "estoques_produtoId_lojaId_cor_tamanho_key";

-- Remover colunas antigas
ALTER TABLE "estoques" DROP COLUMN IF EXISTS "lojaId";
ALTER TABLE "estoques" DROP COLUMN IF EXISTS "cor";
ALTER TABLE "estoques" DROP COLUMN IF EXISTS "tamanho";

-- Adicionar constraint unique em produtoId (garantindo apenas uma linha por produto)
-- Primeiro, remover qualquer duplicata restante
DELETE FROM "estoques" a
USING "estoques" b
WHERE a.id < b.id AND a."produtoId" = b."produtoId";

ALTER TABLE "estoques" ADD CONSTRAINT "estoques_produtoId_key" UNIQUE ("produtoId");
