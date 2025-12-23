import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { LogService } from '../log/log.service';
import { CreateSubcategoriaNivel1Dto } from './dto/create-subcategoria-nivel1.dto';
import { UpdateSubcategoriaNivel1Dto } from './dto/update-subcategoria-nivel1.dto';
import { gerarSlug } from '../utils/slug.helper';

@Injectable()
export class SubcategoriaNivel1Service {
  constructor(
    private prisma: PrismaService,
    private logService: LogService,
  ) {}

  async create(createDto: CreateSubcategoriaNivel1Dto, usuario: string) {
    // Gerar slug automaticamente se não fornecido
    const slug = createDto.slug || gerarSlug(createDto.nome);
    
    // Verificar se slug já existe
    const existeSlug = await this.prisma.subcategoriaNivel1.findUnique({
      where: { slug },
    });

    if (existeSlug) {
      throw new ConflictException('Slug já existe');
    }

    // Verificar se categoria existe e está ativa
    const categoria = await this.prisma.categoria.findUnique({
      where: { id: createDto.categoriaId },
    });

    if (!categoria) {
      throw new NotFoundException('Categoria não encontrada');
    }

    const subcategoria = await this.prisma.subcategoriaNivel1.create({
      data: {
        nome: createDto.nome,
        descricao: createDto.descricao,
        slug: slug,
        status: createDto.status ?? true,
        categoriaId: createDto.categoriaId,
      },
    });

    await this.logService.criarLog(
      'SubcategoriaNivel1',
      subcategoria.id,
      'CREATE',
      usuario,
    );

    return subcategoria;
  }

  async findAll(categoriaId?: number) {
    const where = categoriaId ? { categoriaId } : {};
    return this.prisma.subcategoriaNivel1.findMany({
      where,
      include: {
        categoria: true,
        subcategoriasNivel2: {
          include: {
            subcategoriasNivel3: true,
          },
        },
        _count: {
          select: { produtos: true, subcategoriasNivel2: true },
        },
      },
      orderBy: { nome: 'asc' },
    });
  }

  async findOne(id: number) {
    const subcategoria = await this.prisma.subcategoriaNivel1.findUnique({
      where: { id },
      include: {
        categoria: true,
        subcategoriasNivel2: true,
        produtos: true,
      },
    });

    if (!subcategoria) {
      throw new NotFoundException('Subcategoria Nível 1 não encontrada');
    }

    return subcategoria;
  }

  async update(id: number, updateDto: UpdateSubcategoriaNivel1Dto, usuario: string) {
    const subcategoria = await this.findOne(id);

    // Gerar slug automaticamente se nome foi alterado e slug não foi fornecido
    const data: any = { ...updateDto };
    if (updateDto.nome && !updateDto.slug) {
      data.slug = gerarSlug(updateDto.nome);
    } else if (updateDto.slug) {
      data.slug = updateDto.slug;
    }

    // Verificar se slug já existe (se está sendo alterado)
    if (data.slug && data.slug !== subcategoria.slug) {
      const existeSlug = await this.prisma.subcategoriaNivel1.findUnique({
        where: { slug: data.slug },
      });

      if (existeSlug) {
        throw new ConflictException('Slug já existe');
      }
    }

    // Verificar se categoria existe (se está sendo alterada)
    if (updateDto.categoriaId) {
      const categoria = await this.prisma.categoria.findUnique({
        where: { id: updateDto.categoriaId },
      });

      if (!categoria) {
        throw new NotFoundException('Categoria não encontrada');
      }
    }

    const subcategoriaAtualizada = await this.prisma.subcategoriaNivel1.update({
      where: { id },
      data,
    });

    await this.logService.criarLog(
      'SubcategoriaNivel1',
      id,
      'UPDATE',
      usuario,
    );

    return subcategoriaAtualizada;
  }

  async inativar(id: number, usuario: string) {
    const subcategoria = await this.findOne(id);

    // Inativar subcategoria e todas as filhas (nível 2 e 3)
    await this.inativarCascata(id, usuario);

    return { message: 'Subcategoria Nível 1 inativada com sucesso' };
  }

  private async inativarCascata(id: number, usuario: string) {
    // Buscar subcategorias nível 2
    const subcategoriasNivel2 = await this.prisma.subcategoriaNivel2.findMany({
      where: { subcategoriaNivel1Id: id },
    });

    // Inativar subcategoria atual
    await this.prisma.subcategoriaNivel1.update({
      where: { id },
      data: { status: false },
    });

    await this.logService.criarLog('SubcategoriaNivel1', id, 'INATIVAR', usuario);

    // Inativar recursivamente todas as filhas nível 2
    for (const subcat2 of subcategoriasNivel2) {
      // Inativar subcategorias nível 3
      const subcategoriasNivel3 = await this.prisma.subcategoriaNivel3.findMany({
        where: { subcategoriaNivel2Id: subcat2.id },
      });

      await this.prisma.subcategoriaNivel2.update({
        where: { id: subcat2.id },
        data: { status: false },
      });

      await this.logService.criarLog('SubcategoriaNivel2', subcat2.id, 'INATIVAR', usuario);

      for (const subcat3 of subcategoriasNivel3) {
        await this.prisma.subcategoriaNivel3.update({
          where: { id: subcat3.id },
          data: { status: false },
        });

        await this.logService.criarLog('SubcategoriaNivel3', subcat3.id, 'INATIVAR', usuario);
      }
    }
  }

  async remove(id: number, usuario: string) {
    const subcategoria = await this.findOne(id);

    // Verificar se há produtos associados
    const produtos = await this.prisma.produto.findMany({
      where: { subcategoriaNivel1Id: id },
    });

    if (produtos.length > 0) {
      throw new BadRequestException(
        'Não é possível excluir subcategoria com produtos associados',
      );
    }

    // A exclusão em cascata das subcategorias filhas será feita automaticamente pelo Prisma
    // devido ao onDelete: Cascade configurado no schema
    await this.prisma.subcategoriaNivel1.delete({
      where: { id },
    });

    await this.logService.criarLog('SubcategoriaNivel1', id, 'DELETE', usuario);

    return { message: 'Subcategoria Nível 1 excluída com sucesso' };
  }

  async findAtivas(categoriaId?: number) {
    const where: any = { status: true };
    if (categoriaId) {
      where.categoriaId = categoriaId;
    }
    return this.prisma.subcategoriaNivel1.findMany({
      where,
      include: {
        categoria: true,
      },
      orderBy: { nome: 'asc' },
    });
  }
}
