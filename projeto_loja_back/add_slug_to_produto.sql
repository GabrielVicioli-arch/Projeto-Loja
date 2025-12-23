-- Adicionar coluna slug (opcional primeiro)
ALTER TABLE "produtos" ADD COLUMN IF NOT EXISTS "slug" TEXT;

-- Atualizar slugs existentes baseado no nome
UPDATE "produtos" 
SET "slug" = LOWER(REGEXP_REPLACE(REGEXP_REPLACE("nome", '[^a-zA-Z0-9]+', '-', 'g'), '^-|-$', '', 'g'))
WHERE "slug" IS NULL;

-- Criar índice único para slug (se não existir)
CREATE UNIQUE INDEX IF NOT EXISTS "produtos_slug_key" ON "produtos"("slug");

-- Tornar slug obrigatório após preencher valores existentes
ALTER TABLE "produtos" ALTER COLUMN "slug" SET NOT NULL;

