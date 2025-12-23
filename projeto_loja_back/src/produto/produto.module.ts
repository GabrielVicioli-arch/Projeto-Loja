import { Module } from '@nestjs/common';
import { ProdutoService } from './produto.service';
import { ProdutoController } from './produto.controller';
import { LogModule } from '../log/log.module';
import { CategoriaModule } from '../categoria/categoria.module';
import { EstoqueModule } from '../estoque/estoque.module';
import { ExternalModule } from '../external/external.module';

@Module({
  imports: [LogModule, CategoriaModule, EstoqueModule, ExternalModule],
  controllers: [ProdutoController],
  providers: [ProdutoService],
  exports: [ProdutoService],
})
export class ProdutoModule {}













