import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { CategoriaModule } from './categoria/categoria.module';
import { ProdutoModule } from './produto/produto.module';
import { LojaModule } from './loja/loja.module';
import { EstoqueModule } from './estoque/estoque.module';
import { LogModule } from './log/log.module';
import { DashboardModule } from './dashboard/dashboard.module';
import { ExternalModule } from './external/external.module';
import { SubcategoriaNivel1Module } from './subcategoria-nivel1/subcategoria-nivel1.module';
import { SubcategoriaNivel2Module } from './subcategoria-nivel2/subcategoria-nivel2.module';
import { SubcategoriaNivel3Module } from './subcategoria-nivel3/subcategoria-nivel3.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    PrismaModule,
    AuthModule,
    CategoriaModule,
    ProdutoModule,
    LojaModule,
    EstoqueModule,
    LogModule,
    DashboardModule,
    ExternalModule,
    SubcategoriaNivel1Module,
    SubcategoriaNivel2Module,
    SubcategoriaNivel3Module,
  ],
})
export class AppModule {}













