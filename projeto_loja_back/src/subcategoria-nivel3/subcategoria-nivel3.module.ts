import { Module } from '@nestjs/common';
import { SubcategoriaNivel3Service } from './subcategoria-nivel3.service';
import { SubcategoriaNivel3Controller } from './subcategoria-nivel3.controller';
import { PrismaModule } from '../prisma/prisma.module';
import { LogModule } from '../log/log.module';

@Module({
  providers: [SubcategoriaNivel3Service],
  controllers: [SubcategoriaNivel3Controller],
  imports: [PrismaModule, LogModule],
  exports: [SubcategoriaNivel3Service],
})
export class SubcategoriaNivel3Module {}
