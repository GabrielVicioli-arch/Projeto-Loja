import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { LogService } from '../log/log.service';
import { CreateSubcategoriaNivel2Dto } from './dto/create-subcategoria-nivel2.dto';
import { UpdateSubcategoriaNivel2Dto } from './dto/update-subcategoria-nivel2.dto';
import { gerarSlug } from '../utils/slug.helper';

@Injectable()
export class SubcategoriaNivel2Service {
  constructor(
    private prisma: PrismaService,
    private logService: LogService,
  ) {}

  async create(createDto: CreateSubcategoriaNivel2Dto, usuario: string) {
    // Gerar slug automaticamente se não fornecido
    const slug = createDto.slug || gerarSlug(createDto.nome);
    
    const existeSlug = await this.prisma.subcategoriaNivel2.findUnique({
      where: { slug },
    });

    if (existeSlug) {
      throw new ConflictException('Slug já existe');
    }

    const subcategoriaNivel1 = await this.prisma.subcategoriaNivel1.findUnique({
      where: { id: createDto.subcategoriaNivel1Id },
    });

    if (!subcategoriaNivel1) {
      throw new NotFoundException('Subcategoria Nível 1 não encontrada');
    }

    const subcategoria = await this.prisma.subcategoriaNivel2.create({
      data: {
        nome: createDto.nome,
        descricao: createDto.descricao,
        slug: slug,
        status: createDto.status ?? true,
        subcategoriaNivel1Id: createDto.subcategoriaNivel1Id,
      },
    });

    await this.logService.criarLog(
      'SubcategoriaNivel2',
      subcategoria.id,
      'CREATE',
      usuario,
    );

    return subcategoria;
  }

  async findAll(subcategoriaNivel1Id?: number) {
    const where = subcategoriaNivel1Id ? { subcategoriaNivel1Id } : {};
    return this.prisma.subcategoriaNivel2.findMany({
      where,
      include: {
        subcategoriaNivel1: {
          include: { categoria: true },
        },
        _count: {
          select: { produtos: true, subcategoriasNivel3: true },
        },
      },
      orderBy: { nome: 'asc' },
    });
  }

  async findOne(id: number) {
    const subcategoria = await this.prisma.subcategoriaNivel2.findUnique({
      where: { id },
      include: {
        subcategoriaNivel1: {
          include: { categoria: true },
        },
        subcategoriasNivel3: true,
        produtos: true,
      },
    });

    if (!subcategoria) {
      throw new NotFoundException('Subcategoria Nível 2 não encontrada');
    }

    return subcategoria;
  }

  async update(id: number, updateDto: UpdateSubcategoriaNivel2Dto, usuario: string) {
    const subcategoria = await this.findOne(id);

    // Gerar slug automaticamente se nome foi alterado e slug não foi fornecido
    const data: any = { ...updateDto };
    if (updateDto.nome && !updateDto.slug) {
      data.slug = gerarSlug(updateDto.nome);
    } else if (updateDto.slug) {
      data.slug = updateDto.slug;
    }

    if (data.slug && data.slug !== subcategoria.slug) {
      const existeSlug = await this.prisma.subcategoriaNivel2.findUnique({
        where: { slug: data.slug },
      });

      if (existeSlug) {
        throw new ConflictException('Slug já existe');
      }
    }

    if (updateDto.subcategoriaNivel1Id) {
      const subcategoriaNivel1 = await this.prisma.subcategoriaNivel1.findUnique({
        where: { id: updateDto.subcategoriaNivel1Id },
      });

      if (!subcategoriaNivel1) {
        throw new NotFoundException('Subcategoria Nível 1 não encontrada');
      }
    }

    const subcategoriaAtualizada = await this.prisma.subcategoriaNivel2.update({
      where: { id },
      data,
    });

    await this.logService.criarLog('SubcategoriaNivel2', id, 'UPDATE', usuario);

    return subcategoriaAtualizada;
  }

  async inativar(id: number, usuario: string) {
    const subcategoria = await this.findOne(id);

    // Inativar subcategorias nível 3
    const subcategoriasNivel3 = await this.prisma.subcategoriaNivel3.findMany({
      where: { subcategoriaNivel2Id: id },
    });

    await this.prisma.subcategoriaNivel2.update({
      where: { id },
      data: { status: false },
    });

    await this.logService.criarLog('SubcategoriaNivel2', id, 'INATIVAR', usuario);

    for (const subcat3 of subcategoriasNivel3) {
      await this.prisma.subcategoriaNivel3.update({
        where: { id: subcat3.id },
        data: { status: false },
      });

      await this.logService.criarLog('SubcategoriaNivel3', subcat3.id, 'INATIVAR', usuario);
    }

    return { message: 'Subcategoria Nível 2 inativada com sucesso' };
  }

  async remove(id: number, usuario: string) {
    const subcategoria = await this.findOne(id);

    const produtos = await this.prisma.produto.findMany({
      where: { subcategoriaNivel2Id: id },
    });

    if (produtos.length > 0) {
      throw new BadRequestException(
        'Não é possível excluir subcategoria com produtos associados',
      );
    }

    // A exclusão em cascata das subcategorias nível 3 será feita automaticamente pelo Prisma
    // devido ao onDelete: Cascade configurado no schema
    await this.prisma.subcategoriaNivel2.delete({
      where: { id },
    });

    await this.logService.criarLog('SubcategoriaNivel2', id, 'DELETE', usuario);

    return { message: 'Subcategoria Nível 2 excluída com sucesso' };
  }

  async findAtivas(subcategoriaNivel1Id?: number) {
    const where: any = { status: true };
    if (subcategoriaNivel1Id) {
      where.subcategoriaNivel1Id = subcategoriaNivel1Id;
    }
    return this.prisma.subcategoriaNivel2.findMany({
      where,
      include: {
        subcategoriaNivel1: {
          include: { categoria: true },
        },
      },
      orderBy: { nome: 'asc' },
    });
  }
}
