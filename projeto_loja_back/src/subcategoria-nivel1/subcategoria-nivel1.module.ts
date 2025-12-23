import { Module } from '@nestjs/common';
import { SubcategoriaNivel1Service } from './subcategoria-nivel1.service';
import { SubcategoriaNivel1Controller } from './subcategoria-nivel1.controller';
import { PrismaModule } from '../prisma/prisma.module';
import { LogModule } from '../log/log.module';

@Module({
  providers: [SubcategoriaNivel1Service],
  controllers: [SubcategoriaNivel1Controller],
  imports: [PrismaModule, LogModule],
  exports: [SubcategoriaNivel1Service],
})
export class SubcategoriaNivel1Module {}
