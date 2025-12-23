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
import { SubcategoriaNivel2Service } from './subcategoria-nivel2.service';
import { CreateSubcategoriaNivel2Dto } from './dto/create-subcategoria-nivel2.dto';
import { UpdateSubcategoriaNivel2Dto } from './dto/update-subcategoria-nivel2.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('subcategoria-nivel2')
@UseGuards(JwtAuthGuard)
export class SubcategoriaNivel2Controller {
  constructor(
    private readonly subcategoriaNivel2Service: SubcategoriaNivel2Service,
  ) {}

  @Post()
  create(@Body() createDto: CreateSubcategoriaNivel2Dto, @Request() req) {
    return this.subcategoriaNivel2Service.create(
      createDto,
      req.user?.username || 'admin',
    );
  }

  @Get()
  findAll(@Query('subcategoriaNivel1Id') subcategoriaNivel1Id?: string) {
    return this.subcategoriaNivel2Service.findAll(
      subcategoriaNivel1Id ? +subcategoriaNivel1Id : undefined,
    );
  }

  @Get('ativas')
  findAtivas(@Query('subcategoriaNivel1Id') subcategoriaNivel1Id?: string) {
    return this.subcategoriaNivel2Service.findAtivas(
      subcategoriaNivel1Id ? +subcategoriaNivel1Id : undefined,
    );
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.subcategoriaNivel2Service.findOne(+id);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() updateDto: UpdateSubcategoriaNivel2Dto,
    @Request() req,
  ) {
    return this.subcategoriaNivel2Service.update(
      +id,
      updateDto,
      req.user?.username || 'admin',
    );
  }

  @Patch(':id/inativar')
  inativar(@Param('id') id: string, @Request() req) {
    return this.subcategoriaNivel2Service.inativar(
      +id,
      req.user?.username || 'admin',
    );
  }

  @Delete(':id')
  remove(@Param('id') id: string, @Request() req) {
    return this.subcategoriaNivel2Service.remove(
      +id,
      req.user?.username || 'admin',
    );
  }
}
