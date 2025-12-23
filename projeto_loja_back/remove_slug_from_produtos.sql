-- Script para remover coluna slug da tabela produtos
-- Execute este script no PgAdmin ou cliente PostgreSQL

-- 1. Remover índice único se existir
DROP INDEX IF EXISTS "produtos_slug_key";

-- 2. Remover coluna slug
ALTER TABLE "produtos" DROP COLUMN IF EXISTS "slug";

