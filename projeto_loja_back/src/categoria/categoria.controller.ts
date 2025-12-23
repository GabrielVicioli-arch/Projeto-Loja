import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Request,
} from '@nestjs/common';
import { CategoriaService } from './categoria.service';
import { CreateCategoriaDto } from './dto/create-categoria.dto';
import { UpdateCategoriaDto } from './dto/update-categoria.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('categoria')
@UseGuards(JwtAuthGuard)
export class CategoriaController {
  constructor(private readonly categoriaService: CategoriaService) {}

  @Post()
  create(@Body() createCategoriaDto: CreateCategoriaDto, @Request() req) {
    return this.categoriaService.create(
      createCategoriaDto,
      req.user?.username || 'admin',
    );
  }

  @Get()
  findAll() {
    return this.categoriaService.findAll();
  }

  @Get('ativas')
  findAtivas() {
    return this.categoriaService.findAtivas();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.categoriaService.findOne(+id);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() updateCategoriaDto: UpdateCategoriaDto,
    @Request() req,
  ) {
    return this.categoriaService.update(
      +id,
      updateCategoriaDto,
      req.user?.username || 'admin',
    );
  }

  @Get(':id/produtos-e-subcategorias')
  getProdutosESubcategorias(@Param('id') id: string) {
    return this.categoriaService.getProdutosESubcategoriasVinculados(+id);
  }

  @Patch(':id/inativar')
  inativar(@Param('id') id: string, @Request() req) {
    return this.categoriaService.inativar(+id, req.user?.username || 'admin');
  }

  @Delete(':id')
  remove(@Param('id') id: string, @Request() req) {
    return this.categoriaService.remove(+id, req.user?.username || 'admin');
  }
}


