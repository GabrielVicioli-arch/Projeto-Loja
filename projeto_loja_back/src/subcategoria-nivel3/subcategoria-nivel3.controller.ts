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
import { SubcategoriaNivel3Service } from './subcategoria-nivel3.service';
import { CreateSubcategoriaNivel3Dto } from './dto/create-subcategoria-nivel3.dto';
import { UpdateSubcategoriaNivel3Dto } from './dto/update-subcategoria-nivel3.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('subcategoria-nivel3')
@UseGuards(JwtAuthGuard)
export class SubcategoriaNivel3Controller {
  constructor(
    private readonly subcategoriaNivel3Service: SubcategoriaNivel3Service,
  ) {}

  @Post()
  create(@Body() createDto: CreateSubcategoriaNivel3Dto, @Request() req) {
    return this.subcategoriaNivel3Service.create(
      createDto,
      req.user?.username || 'admin',
    );
  }

  @Get()
  findAll(@Query('subcategoriaNivel2Id') subcategoriaNivel2Id?: string) {
    return this.subcategoriaNivel3Service.findAll(
      subcategoriaNivel2Id ? +subcategoriaNivel2Id : undefined,
    );
  }

  @Get('ativas')
  findAtivas(@Query('subcategoriaNivel2Id') subcategoriaNivel2Id?: string) {
    return this.subcategoriaNivel3Service.findAtivas(
      subcategoriaNivel2Id ? +subcategoriaNivel2Id : undefined,
    );
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.subcategoriaNivel3Service.findOne(+id);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() updateDto: UpdateSubcategoriaNivel3Dto,
    @Request() req,
  ) {
    return this.subcategoriaNivel3Service.update(
      +id,
      updateDto,
      req.user?.username || 'admin',
    );
  }

  @Patch(':id/inativar')
  inativar(@Param('id') id: string, @Request() req) {
    return this.subcategoriaNivel3Service.inativar(
      +id,
      req.user?.username || 'admin',
    );
  }

  @Delete(':id')
  remove(@Param('id') id: string, @Request() req) {
    return this.subcategoriaNivel3Service.remove(
      +id,
      req.user?.username || 'admin',
    );
  }
}
