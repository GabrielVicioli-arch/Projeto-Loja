import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  UseGuards,
  Request,
} from '@nestjs/common';
import { SubcategoriaNivel1Service } from './subcategoria-nivel1.service';
import { CreateSubcategoriaNivel1Dto } from './dto/create-subcategoria-nivel1.dto';
import { UpdateSubcategoriaNivel1Dto } from './dto/update-subcategoria-nivel1.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('subcategoria-nivel1')
@UseGuards(JwtAuthGuard)
export class SubcategoriaNivel1Controller {
  constructor(
    private readonly subcategoriaNivel1Service: SubcategoriaNivel1Service,
  ) {}

  @Post()
  create(@Body() createDto: CreateSubcategoriaNivel1Dto, @Request() req) {
    return this.subcategoriaNivel1Service.create(
      createDto,
      req.user?.username || 'admin',
    );
  }

  @Get()
  findAll(@Query('categoriaId') categoriaId?: string) {
    return this.subcategoriaNivel1Service.findAll(
      categoriaId ? +categoriaId : undefined,
    );
  }

  @Get('ativas')
  findAtivas(@Query('categoriaId') categoriaId?: string) {
    return this.subcategoriaNivel1Service.findAtivas(
      categoriaId ? +categoriaId : undefined,
    );
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.subcategoriaNivel1Service.findOne(+id);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() updateDto: UpdateSubcategoriaNivel1Dto,
    @Request() req,
  ) {
    return this.subcategoriaNivel1Service.update(
      +id,
      updateDto,
      req.user?.username || 'admin',
    );
  }

  @Patch(':id/inativar')
  inativar(@Param('id') id: string, @Request() req) {
    return this.subcategoriaNivel1Service.inativar(
      +id,
      req.user?.username || 'admin',
    );
  }

  @Delete(':id')
  remove(@Param('id') id: string, @Request() req) {
    return this.subcategoriaNivel1Service.remove(
      +id,
      req.user?.username || 'admin',
    );
  }
}
