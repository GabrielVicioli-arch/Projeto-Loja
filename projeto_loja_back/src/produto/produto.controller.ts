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
  UseInterceptors,
  UploadedFile,
  Query,
  BadRequestException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';
import * as fs from 'fs';
import { ProdutoService } from './produto.service';
import { CreateProdutoDto } from './dto/create-produto.dto';
import { UpdateProdutoDto } from './dto/update-produto.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('produto')
@UseGuards(JwtAuthGuard)
export class ProdutoController {
  constructor(private readonly produtoService: ProdutoService) {}

  @Post()
  create(@Body() createProdutoDto: CreateProdutoDto, @Request() req) {
    return this.produtoService.create(
      createProdutoDto,
      req.user?.username || 'admin',
    );
  }

  @Get()
  findAll(
    @Query('categoriaId') categoriaId?: string,
    @Query('subcategoriaNivel1Id') subcategoriaNivel1Id?: string,
    @Query('subcategoriaNivel2Id') subcategoriaNivel2Id?: string,
    @Query('subcategoriaNivel3Id') subcategoriaNivel3Id?: string,
    @Query('status') status?: string,
  ) {
    const filtros: any = {};
    if (categoriaId) filtros.categoriaId = +categoriaId;
    if (subcategoriaNivel1Id) filtros.subcategoriaNivel1Id = +subcategoriaNivel1Id;
    if (subcategoriaNivel2Id) filtros.subcategoriaNivel2Id = +subcategoriaNivel2Id;
    if (subcategoriaNivel3Id) filtros.subcategoriaNivel3Id = +subcategoriaNivel3Id;
    if (status !== undefined) filtros.status = status === 'true';
    return this.produtoService.findAll(filtros);
  }

  @Get('sem-estoque')
  getProdutosSemEstoque() {
    return this.produtoService.getProdutosSemEstoque();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.produtoService.findOne(+id);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() updateProdutoDto: UpdateProdutoDto,
    @Request() req,
  ) {
    return this.produtoService.update(
      +id,
      updateProdutoDto,
      req.user?.username || 'admin',
    );
  }

  @Patch(':id/ativar')
  ativar(@Param('id') id: string, @Request() req) {
    return this.produtoService.ativar(+id, req.user?.username || 'admin');
  }

  @Get(':id/lojas-vinculadas')
  getLojasVinculadas(@Param('id') id: string) {
    return this.produtoService.getLojasVinculadas(+id);
  }

  @Patch(':id/inativar')
  inativar(@Param('id') id: string, @Request() req) {
    return this.produtoService.inativar(+id, req.user?.username || 'admin');
  }

  @Delete(':id')
  remove(@Param('id') id: string, @Request() req) {
    return this.produtoService.remove(+id, req.user?.username || 'admin');
  }

  @Post(':id/imagens')
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: (req, file, cb) => {
          const uploadPath = './uploads';
          if (!fs.existsSync(uploadPath)) {
            fs.mkdirSync(uploadPath, { recursive: true });
          }
          cb(null, uploadPath);
        },
        filename: (req, file, cb) => {
          const uniqueSuffix =
            Date.now() + '-' + Math.round(Math.random() * 1e9);
          cb(null, `${uniqueSuffix}${extname(file.originalname)}`);
        },
      }),
      fileFilter: (req, file, cb) => {
        const allowedMimes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
        if (allowedMimes.includes(file.mimetype)) {
          cb(null, true);
        } else {
          cb(new BadRequestException('Formato de imagem inválido. Use JPG, PNG ou WebP.'), false);
        }
      },
      limits: {
        fileSize: 5 * 1024 * 1024, // 5MB
      },
    }),
  )
  async uploadImagem(
    @Param('id') id: string,
    @UploadedFile() file: Express.Multer.File,
  ) {
    if (!file) {
      throw new BadRequestException('Arquivo não fornecido');
    }

    const url = `/uploads/${file.filename}`;
    return this.produtoService.adicionarImagem(+id, url);
  }

  @Delete('imagens/:id')
  removerImagem(@Param('id') id: string) {
    return this.produtoService.removerImagem(+id);
  }
}

