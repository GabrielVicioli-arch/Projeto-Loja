import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { LogService } from '../log/log.service';
import { CreateSubcategoriaNivel3Dto } from './dto/create-subcategoria-nivel3.dto';
import { UpdateSubcategoriaNivel3Dto } from './dto/update-subcategoria-nivel3.dto';
import { gerarSlug } from '../utils/slug.helper';

@Injectable()
export class SubcategoriaNivel3Service {
  constructor(
    private prisma: PrismaService,
    private logService: LogService,
  ) {}

  async create(createDto: CreateSubcategoriaNivel3Dto, usuario: string) {
    // Gerar slug automaticamente se não fornecido
    const slug = createDto.slug || gerarSlug(createDto.nome);
    
    const existeSlug = await this.prisma.subcategoriaNivel3.findUnique({
      where: { slug },
    });

    if (existeSlug) {
      throw new ConflictException('Slug já existe');
    }

    const subcategoriaNivel2 = await this.prisma.subcategoriaNivel2.findUnique({
      where: { id: createDto.subcategoriaNivel2Id },
    });

    if (!subcategoriaNivel2) {
      throw new NotFoundException('Subcategoria Nível 2 não encontrada');
    }

    const subcategoria = await this.prisma.subcategoriaNivel3.create({
      data: {
        nome: createDto.nome,
        descricao: createDto.descricao,
        slug: slug,
        status: createDto.status ?? true,
        subcategoriaNivel2Id: createDto.subcategoriaNivel2Id,
      },
    });

    await this.logService.criarLog(
      'SubcategoriaNivel3',
      subcategoria.id,
      'CREATE',
      usuario,
    );

    return subcategoria;
  }

  async findAll(subcategoriaNivel2Id?: number) {
    const where = subcategoriaNivel2Id ? { subcategoriaNivel2Id } : {};
    return this.prisma.subcategoriaNivel3.findMany({
      where,
      include: {
        subcategoriaNivel2: {
          include: {
            subcategoriaNivel1: {
              include: { categoria: true },
            },
          },
        },
        _count: {
          select: { produtos: true },
        },
      },
      orderBy: { nome: 'asc' },
    });
  }

  async findOne(id: number) {
    const subcategoria = await this.prisma.subcategoriaNivel3.findUnique({
      where: { id },
      include: {
        subcategoriaNivel2: {
          include: {
            subcategoriaNivel1: {
              include: { categoria: true },
            },
          },
        },
        produtos: true,
      },
    });

    if (!subcategoria) {
      throw new NotFoundException('Subcategoria Nível 3 não encontrada');
    }

    return subcategoria;
  }

  async update(id: number, updateDto: UpdateSubcategoriaNivel3Dto, usuario: string) {
    const subcategoria = await this.findOne(id);

    // Gerar slug automaticamente se nome foi alterado e slug não foi fornecido
    const data: any = { ...updateDto };
    if (updateDto.nome && !updateDto.slug) {
      data.slug = gerarSlug(updateDto.nome);
    } else if (updateDto.slug) {
      data.slug = updateDto.slug;
    }

    if (data.slug && data.slug !== subcategoria.slug) {
      const existeSlug = await this.prisma.subcategoriaNivel3.findUnique({
        where: { slug: data.slug },
      });

      if (existeSlug) {
        throw new ConflictException('Slug já existe');
      }
    }

    if (updateDto.subcategoriaNivel2Id) {
      const subcategoriaNivel2 = await this.prisma.subcategoriaNivel2.findUnique({
        where: { id: updateDto.subcategoriaNivel2Id },
      });

      if (!subcategoriaNivel2) {
        throw new NotFoundException('Subcategoria Nível 2 não encontrada');
      }
    }

    const subcategoriaAtualizada = await this.prisma.subcategoriaNivel3.update({
      where: { id },
      data,
    });

    await this.logService.criarLog('SubcategoriaNivel3', id, 'UPDATE', usuario);

    return subcategoriaAtualizada;
  }

  async inativar(id: number, usuario: string) {
    const subcategoria = await this.findOne(id);

    await this.prisma.subcategoriaNivel3.update({
      where: { id },
      data: { status: false },
    });

    await this.logService.criarLog('SubcategoriaNivel3', id, 'INATIVAR', usuario);

    return { message: 'Subcategoria Nível 3 inativada com sucesso' };
  }

  async remove(id: number, usuario: string) {
    const subcategoria = await this.findOne(id);

    const produtos = await this.prisma.produto.findMany({
      where: { subcategoriaNivel3Id: id },
    });

    if (produtos.length > 0) {
      throw new BadRequestException(
        'Não é possível excluir subcategoria com produtos associados',
      );
    }

    await this.prisma.subcategoriaNivel3.delete({
      where: { id },
    });

    await this.logService.criarLog('SubcategoriaNivel3', id, 'DELETE', usuario);

    return { message: 'Subcategoria Nível 3 excluída com sucesso' };
  }

  async findAtivas(subcategoriaNivel2Id?: number) {
    const where: any = { status: true };
    if (subcategoriaNivel2Id) {
      where.subcategoriaNivel2Id = subcategoriaNivel2Id;
    }
    return this.prisma.subcategoriaNivel3.findMany({
      where,
      include: {
        subcategoriaNivel2: {
          include: {
            subcategoriaNivel1: {
              include: { categoria: true },
            },
          },
        },
      },
      orderBy: { nome: 'asc' },
    });
  }
}
