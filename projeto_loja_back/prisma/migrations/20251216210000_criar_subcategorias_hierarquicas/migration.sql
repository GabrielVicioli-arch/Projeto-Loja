-- Criar tabela de Subcategoria Nível 1
CREATE TABLE "subcategorias_nivel1" (
    "id" SERIAL NOT NULL,
    "nome" TEXT NOT NULL,
    "descricao" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "status" BOOLEAN NOT NULL DEFAULT true,
    "categoriaId" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "subcategorias_nivel1_pkey" PRIMARY KEY ("id")
);

-- Criar tabela de Subcategoria Nível 2
CREATE TABLE "subcategorias_nivel2" (
    "id" SERIAL NOT NULL,
    "nome" TEXT NOT NULL,
    "descricao" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "status" BOOLEAN NOT NULL DEFAULT true,
    "subcategoriaNivel1Id" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "subcategorias_nivel2_pkey" PRIMARY KEY ("id")
);

-- Criar tabela de Subcategoria Nível 3
CREATE TABLE "subcategorias_nivel3" (
    "id" SERIAL NOT NULL,
    "nome" TEXT NOT NULL,
    "descricao" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "status" BOOLEAN NOT NULL DEFAULT true,
    "subcategoriaNivel2Id" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "subcategorias_nivel3_pkey" PRIMARY KEY ("id")
);

-- Adicionar constraints de unique para slugs
CREATE UNIQUE INDEX "subcategorias_nivel1_slug_key" ON "subcategorias_nivel1"("slug");
CREATE UNIQUE INDEX "subcategorias_nivel2_slug_key" ON "subcategorias_nivel2"("slug");
CREATE UNIQUE INDEX "subcategorias_nivel3_slug_key" ON "subcategorias_nivel3"("slug");

-- Adicionar foreign keys
ALTER TABLE "subcategorias_nivel1" ADD CONSTRAINT "subcategorias_nivel1_categoriaId_fkey" FOREIGN KEY ("categoriaId") REFERENCES "categorias"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "subcategorias_nivel2" ADD CONSTRAINT "subcategorias_nivel2_subcategoriaNivel1Id_fkey" FOREIGN KEY ("subcategoriaNivel1Id") REFERENCES "subcategorias_nivel1"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "subcategorias_nivel3" ADD CONSTRAINT "subcategorias_nivel3_subcategoriaNivel2Id_fkey" FOREIGN KEY ("subcategoriaNivel2Id") REFERENCES "subcategorias_nivel2"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Adicionar colunas opcionais ao produto
ALTER TABLE "produtos" ADD COLUMN IF NOT EXISTS "subcategoriaNivel1Id" INTEGER;
ALTER TABLE "produtos" ADD COLUMN IF NOT EXISTS "subcategoriaNivel2Id" INTEGER;
ALTER TABLE "produtos" ADD COLUMN IF NOT EXISTS "subcategoriaNivel3Id" INTEGER;

-- Adicionar foreign keys no produto
ALTER TABLE "produtos" ADD CONSTRAINT "produtos_subcategoriaNivel1Id_fkey" FOREIGN KEY ("subcategoriaNivel1Id") REFERENCES "subcategorias_nivel1"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "produtos" ADD CONSTRAINT "produtos_subcategoriaNivel2Id_fkey" FOREIGN KEY ("subcategoriaNivel2Id") REFERENCES "subcategorias_nivel2"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "produtos" ADD CONSTRAINT "produtos_subcategoriaNivel3Id_fkey" FOREIGN KEY ("subcategoriaNivel3Id") REFERENCES "subcategorias_nivel3"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- Remover a estrutura antiga de hierarquia (parentId) se existir
-- NOTA: Não removemos parentId ainda para preservar dados existentes
-- A remoção pode ser feita manualmente depois de migrar os dados se necessário












