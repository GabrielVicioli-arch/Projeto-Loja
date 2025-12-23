import { Module } from '@nestjs/common';
import { DashboardService } from './dashboard.service';
import { DashboardController } from './dashboard.controller';
import { ProdutoModule } from '../produto/produto.module';
import { LogModule } from '../log/log.module';

@Module({
  imports: [ProdutoModule, LogModule],
  controllers: [DashboardController],
  providers: [DashboardService],
})
export class DashboardModule {}













