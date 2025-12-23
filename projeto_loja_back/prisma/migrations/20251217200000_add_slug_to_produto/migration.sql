-- AlterTable
ALTER TABLE "produtos" ADD COLUMN "slug" TEXT;

-- Atualizar slugs existentes baseado no nome (caso já existam produtos)
-- Gerar slug a partir do nome: lowercase, substituir espaços e caracteres especiais por hífen
UPDATE "produtos" 
SET "slug" = LOWER(REGEXP_REPLACE(REGEXP_REPLACE("nome", '[^a-zA-Z0-9]+', '-', 'g'), '^-|-$', '', 'g'))
WHERE "slug" IS NULL;

-- Criar índice único para slug
CREATE UNIQUE INDEX "produtos_slug_key" ON "produtos"("slug");

-- Tornar slug obrigatório após preencher valores existentes
ALTER TABLE "produtos" ALTER COLUMN "slug" SET NOT NULL;

