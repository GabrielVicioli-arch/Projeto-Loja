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
} from '@nestjs/common';
import { EstoqueService } from './estoque.service';
import { CreateEstoqueDto } from './dto/create-estoque.dto';
import { UpdateEstoqueDto } from './dto/update-estoque.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('estoque')
@UseGuards(JwtAuthGuard)
export class EstoqueController {
  constructor(private readonly estoqueService: EstoqueService) {}

  @Post()
  create(@Body() createEstoqueDto: CreateEstoqueDto) {
    return this.estoqueService.create(createEstoqueDto);
  }

  @Post('produto/:produtoId/update-or-create')
  updateOrCreateByProduto(
    @Param('produtoId') produtoId: string,
    @Body() createEstoqueDto: CreateEstoqueDto,
  ) {
    return this.estoqueService.updateOrCreateByProduto(+produtoId, createEstoqueDto);
  }

  @Get()
  findAll(@Query('produtoId') produtoId?: string, @Query('lojaId') lojaId?: string) {
    const filtros: any = {};
    if (produtoId) filtros.produtoId = +produtoId;
    if (lojaId) filtros.lojaId = +lojaId;
    return this.estoqueService.findAll(filtros);
  }

  @Get('produto/:produtoId')
  findByProduto(@Param('produtoId') produtoId: string) {
    return this.estoqueService.findByProduto(+produtoId);
  }

  @Get('loja/:lojaId')
  findByLoja(@Param('lojaId') lojaId: string) {
    return this.estoqueService.findByLoja(+lojaId);
  }

  @Delete('produto/:produtoId')
  removeAllByProduto(@Param('produtoId') produtoId: string) {
    return this.estoqueService.removeAllByProduto(+produtoId);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.estoqueService.findOne(+id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateEstoqueDto: UpdateEstoqueDto) {
    return this.estoqueService.update(+id, updateEstoqueDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.estoqueService.remove(+id);
  }
}


