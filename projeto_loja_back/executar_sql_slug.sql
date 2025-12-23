-- Script para adicionar coluna slug à tabela produtos
-- Execute este script no PgAdmin ou cliente PostgreSQL

-- 1. Adicionar coluna slug (opcional primeiro)
ALTER TABLE "produtos" ADD COLUMN IF NOT EXISTS "slug" TEXT;

-- 2. Atualizar slugs existentes baseado no nome dos produtos
UPDATE "produtos" 
SET "slug" = LOWER(REGEXP_REPLACE(REGEXP_REPLACE("nome", '[^a-zA-Z0-9]+', '-', 'g'), '^-|-$', '', 'g'))
WHERE "slug" IS NULL OR "slug" = '';

-- 3. Criar índice único para slug (se não existir)
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_indexes 
        WHERE tablename = 'produtos' 
        AND indexname = 'produtos_slug_key'
    ) THEN
        CREATE UNIQUE INDEX "produtos_slug_key" ON "produtos"("slug");
    END IF;
END $$;

-- 4. Tornar slug obrigatório após preencher valores existentes
ALTER TABLE "produtos" ALTER COLUMN "slug" SET NOT NULL;

