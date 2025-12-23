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
import { LojaService } from './loja.service';
import { CreateLojaDto } from './dto/create-loja.dto';
import { UpdateLojaDto } from './dto/update-loja.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('loja')
@UseGuards(JwtAuthGuard)
export class LojaController {
  constructor(private readonly lojaService: LojaService) {}

  @Post()
  create(@Body() createLojaDto: CreateLojaDto, @Request() req) {
    return this.lojaService.create(
      createLojaDto,
      req.user?.username || 'admin',
    );
  }

  @Get()
  findAll() {
    return this.lojaService.findAll();
  }

  @Get('ativas')
  findAtivas() {
    return this.lojaService.findAtivas();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.lojaService.findOne(+id);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() updateLojaDto: UpdateLojaDto,
    @Request() req,
  ) {
    return this.lojaService.update(
      +id,
      updateLojaDto,
      req.user?.username || 'admin',
    );
  }

  @Get(':id/produtos-vinculados')
  getProdutosVinculados(@Param('id') id: string) {
    return this.lojaService.getProdutosVinculados(+id);
  }

  @Patch(':id/inativar')
  inativar(
    @Param('id') id: string,
    @Body() body: { transferirParaLojaId?: number },
    @Request() req,
  ) {
    return this.lojaService.inativar(
      +id,
      req.user?.username || 'admin',
      body.transferirParaLojaId,
    );
  }

  @Delete(':id')
  remove(@Param('id') id: string, @Request() req) {
    return this.lojaService.remove(+id, req.user?.username || 'admin');
  }
}


