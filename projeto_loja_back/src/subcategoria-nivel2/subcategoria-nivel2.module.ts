import { Module } from '@nestjs/common';
import { SubcategoriaNivel2Service } from './subcategoria-nivel2.service';
import { SubcategoriaNivel2Controller } from './subcategoria-nivel2.controller';
import { PrismaModule } from '../prisma/prisma.module';
import { LogModule } from '../log/log.module';

@Module({
  providers: [SubcategoriaNivel2Service],
  controllers: [SubcategoriaNivel2Controller],
  imports: [PrismaModule, LogModule],
  exports: [SubcategoriaNivel2Service],
})
export class SubcategoriaNivel2Module {}
