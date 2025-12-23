import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { LogService } from '../log/log.service';
import { CreateCategoriaDto } from './dto/create-categoria.dto';
import { UpdateCategoriaDto } from './dto/update-categoria.dto';
import { gerarSlug } from '../utils/slug.helper';

@Injectable()
export class CategoriaService {
  constructor(
    private prisma: PrismaService,
    private logService: LogService,
  ) {}

  async create(createCategoriaDto: CreateCategoriaDto, usuario: string) {
    // Gerar slug automaticamente se não fornecido
    const slug = createCategoriaDto.slug || gerarSlug(createCategoriaDto.nome);
    
    // Verificar se slug já existe
    const existeSlug = await this.prisma.categoria.findUnique({
      where: { slug },
    });

    if (existeSlug) {
      throw new ConflictException('Slug já existe');
    }

    // Gerar slugs das subcategorias se fornecidas
    let slugN1: string | undefined;
    let slugN2: string | undefined;
    let slugN3: string | undefined;

    if (createCategoriaDto.subcategoriaNivel1) {
      slugN1 = createCategoriaDto.subcategoriaNivel1.slug || gerarSlug(createCategoriaDto.subcategoriaNivel1.nome);
      const existeSlugN1 = await this.prisma.subcategoriaNivel1.findUnique({
        where: { slug: slugN1 },
      });

      if (existeSlugN1) {
        throw new ConflictException('Slug da Subcategoria Nível 1 já existe');
      }

      if (createCategoriaDto.subcategoriaNivel1.subcategoriaNivel2) {
        slugN2 = createCategoriaDto.subcategoriaNivel1.subcategoriaNivel2.slug || gerarSlug(createCategoriaDto.subcategoriaNivel1.subcategoriaNivel2.nome);
        const existeSlugN2 = await this.prisma.subcategoriaNivel2.findUnique({
          where: { slug: slugN2 },
        });

        if (existeSlugN2) {
          throw new ConflictException('Slug da Subcategoria Nível 2 já existe');
        }

        if (createCategoriaDto.subcategoriaNivel1.subcategoriaNivel2.subcategoriaNivel3) {
          slugN3 = createCategoriaDto.subcategoriaNivel1.subcategoriaNivel2.subcategoriaNivel3.slug || gerarSlug(createCategoriaDto.subcategoriaNivel1.subcategoriaNivel2.subcategoriaNivel3.nome);
          const existeSlugN3 = await this.prisma.subcategoriaNivel3.findUnique({
            where: { slug: slugN3 },
          });

          if (existeSlugN3) {
            throw new ConflictException('Slug da Subcategoria Nível 3 já existe');
          }
        }
      }
    }

    // Criar categoria
    const categoria = await this.prisma.categoria.create({
      data: {
        nome: createCategoriaDto.nome,
        descricao: createCategoriaDto.descricao,
        slug: slug,
        status: createCategoriaDto.status ?? true,
      },
    });

    await this.logService.criarLog(
      'Categoria',
      categoria.id,
      'CREATE',
      usuario,
    );

    // Criar subcategorias em cascata se fornecidas
    if (createCategoriaDto.subcategoriaNivel1) {
      const subcat1 = await this.prisma.subcategoriaNivel1.create({
        data: {
          nome: createCategoriaDto.subcategoriaNivel1.nome,
          descricao: createCategoriaDto.subcategoriaNivel1.descricao,
          slug: slugN1!,
          status: createCategoriaDto.subcategoriaNivel1.status ?? true,
          categoriaId: categoria.id,
        },
      });

      await this.logService.criarLog(
        'SubcategoriaNivel1',
        subcat1.id,
        'CREATE',
        usuario,
      );

      // Criar subcategoria nível 2 se fornecida
      if (createCategoriaDto.subcategoriaNivel1.subcategoriaNivel2) {
        const subcat2 = await this.prisma.subcategoriaNivel2.create({
          data: {
            nome: createCategoriaDto.subcategoriaNivel1.subcategoriaNivel2.nome,
            descricao: createCategoriaDto.subcategoriaNivel1.subcategoriaNivel2.descricao,
            slug: slugN2!,
            status: createCategoriaDto.subcategoriaNivel1.subcategoriaNivel2.status ?? true,
            subcategoriaNivel1Id: subcat1.id,
          },
        });

        await this.logService.criarLog(
          'SubcategoriaNivel2',
          subcat2.id,
          'CREATE',
          usuario,
        );

        // Criar subcategoria nível 3 se fornecida
        if (createCategoriaDto.subcategoriaNivel1.subcategoriaNivel2.subcategoriaNivel3) {
          const subcat3 = await this.prisma.subcategoriaNivel3.create({
            data: {
              nome: createCategoriaDto.subcategoriaNivel1.subcategoriaNivel2.subcategoriaNivel3.nome,
              descricao: createCategoriaDto.subcategoriaNivel1.subcategoriaNivel2.subcategoriaNivel3.descricao,
              slug: slugN3!,
              status: createCategoriaDto.subcategoriaNivel1.subcategoriaNivel2.subcategoriaNivel3.status ?? true,
              subcategoriaNivel2Id: subcat2.id,
            },
          });

          await this.logService.criarLog(
            'SubcategoriaNivel3',
            subcat3.id,
            'CREATE',
            usuario,
          );
        }
      }
    }

    // Retornar categoria com subcategorias
    return this.findOne(categoria.id);
  }

  async findAll(apenasAtivas: boolean = false) {
    const where = apenasAtivas ? { status: true } : {};
    return this.prisma.categoria.findMany({
      where,
      include: {
        subcategoriasNivel1: {
          include: {
            subcategoriasNivel2: {
              include: {
                subcategoriasNivel3: true,
              },
            },
          },
        },
      },
      orderBy: { nome: 'asc' },
    });
  }

  async findOne(id: number) {
    const categoria = await this.prisma.categoria.findUnique({
      where: { id },
      include: {
        subcategoriasNivel1: {
          include: {
            subcategoriasNivel2: {
              include: {
                subcategoriasNivel3: true,
              },
            },
          },
        },
        produtos: true,
      },
    });

    if (!categoria) {
      throw new NotFoundException('Categoria não encontrada');
    }

    return categoria;
  }

  async update(
    id: number,
    updateCategoriaDto: UpdateCategoriaDto,
    usuario: string,
  ) {
    const categoria = await this.findOne(id);

    // Gerar slug automaticamente se nome foi alterado e slug não foi fornecido
    const data: any = { ...updateCategoriaDto };
    if (updateCategoriaDto.nome && !updateCategoriaDto.slug) {
      data.slug = gerarSlug(updateCategoriaDto.nome);
    } else if (updateCategoriaDto.slug) {
      data.slug = updateCategoriaDto.slug;
    }

    // Verificar se slug já existe (se está sendo alterado)
    if (data.slug && data.slug !== categoria.slug) {
      const existeSlug = await this.prisma.categoria.findUnique({
        where: { slug: data.slug },
      });

      if (existeSlug) {
        throw new ConflictException('Slug já existe');
      }
    }

    const categoriaAtualizada = await this.prisma.categoria.update({
      where: { id },
      data,
    });

    await this.logService.criarLog(
      'Categoria',
      id,
      'UPDATE',
      usuario,
    );

    return categoriaAtualizada;
  }

  async getProdutosESubcategoriasVinculados(id: number) {
    const categoria = await this.findOne(id);

    // Buscar produtos vinculados diretamente à categoria
    const produtos = await this.prisma.produto.findMany({
      where: { categoriaId: id },
      select: {
        id: true,
        nome: true,
        sku: true,
        status: true,
      },
    });

    // Buscar subcategorias nível 1
    const subcategoriasNivel1 = await this.prisma.subcategoriaNivel1.findMany({
      where: { categoriaId: id },
      select: {
        id: true,
        nome: true,
        status: true,
        _count: {
          select: { produtos: true, subcategoriasNivel2: true },
        },
      },
    });

    // Buscar produtos de todas as subcategorias (nível 1, 2 e 3)
    const produtosSubcategorias = [];
    
    for (const subcat1 of subcategoriasNivel1) {
      // Produtos da subcategoria nível 1
      const produtosSub1 = await this.prisma.produto.findMany({
        where: { subcategoriaNivel1Id: subcat1.id },
        select: {
          id: true,
          nome: true,
          sku: true,
          status: true,
        },
      });
      produtosSubcategorias.push(...produtosSub1);

      // Buscar subcategorias nível 2
      const subcategoriasNivel2 = await this.prisma.subcategoriaNivel2.findMany({
        where: { subcategoriaNivel1Id: subcat1.id },
        select: {
          id: true,
          nome: true,
          status: true,
        },
      });

      for (const subcat2 of subcategoriasNivel2) {
        // Produtos da subcategoria nível 2
        const produtosSub2 = await this.prisma.produto.findMany({
          where: { subcategoriaNivel2Id: subcat2.id },
          select: {
            id: true,
            nome: true,
            sku: true,
            status: true,
          },
        });
        produtosSubcategorias.push(...produtosSub2);

        // Buscar subcategorias nível 3
        const subcategoriasNivel3 = await this.prisma.subcategoriaNivel3.findMany({
          where: { subcategoriaNivel2Id: subcat2.id },
          select: {
            id: true,
            nome: true,
            status: true,
          },
        });

        for (const subcat3 of subcategoriasNivel3) {
          // Produtos da subcategoria nível 3
          const produtosSub3 = await this.prisma.produto.findMany({
            where: { subcategoriaNivel3Id: subcat3.id },
            select: {
              id: true,
              nome: true,
              sku: true,
              status: true,
            },
          });
          produtosSubcategorias.push(...produtosSub3);
        }
      }
    }

    return {
      categoria: {
        id: categoria.id,
        nome: categoria.nome,
      },
      produtos: produtos,
      subcategorias: subcategoriasNivel1.map((s) => ({
        id: s.id,
        nome: s.nome,
        status: s.status,
        nivel: 1,
        _count: s._count,
      })),
      produtosSubcategorias: produtosSubcategorias,
    };
  }

  async inativar(id: number, usuario: string) {
    const categoria = await this.findOne(id);

    // Buscar todos os produtos vinculados (diretos e de subcategorias)
    const info = await this.getProdutosESubcategoriasVinculados(id);
    const todosProdutosIds = [
      ...info.produtos.map((p) => p.id),
      ...info.produtosSubcategorias.map((p) => p.id),
    ];

    // Inativar categoria
    await this.prisma.categoria.update({
      where: { id },
      data: { status: false },
    });

    await this.logService.criarLog('Categoria', id, 'INATIVAR', usuario);

    // Inativar todas as subcategorias nível 1 e suas descendentes
    for (const subcat1 of categoria.subcategoriasNivel1) {
      // Inativar subcategoria nível 1
      await this.prisma.subcategoriaNivel1.update({
        where: { id: subcat1.id },
        data: { status: false },
      });

      await this.logService.criarLog('SubcategoriaNivel1', subcat1.id, 'INATIVAR', usuario);

      // Inativar subcategorias nível 2
      for (const subcat2 of subcat1.subcategoriasNivel2) {
        await this.prisma.subcategoriaNivel2.update({
          where: { id: subcat2.id },
          data: { status: false },
        });

        await this.logService.criarLog('SubcategoriaNivel2', subcat2.id, 'INATIVAR', usuario);

        // Inativar subcategorias nível 3
        for (const subcat3 of subcat2.subcategoriasNivel3) {
          await this.prisma.subcategoriaNivel3.update({
            where: { id: subcat3.id },
            data: { status: false },
          });

          await this.logService.criarLog('SubcategoriaNivel3', subcat3.id, 'INATIVAR', usuario);
        }
      }
    }

    // Inativar todos os produtos vinculados
    if (todosProdutosIds.length > 0) {
      await this.prisma.produto.updateMany({
        where: {
          id: {
            in: todosProdutosIds,
          },
        },
        data: {
          status: false,
        },
      });

      // Criar logs para cada produto inativado
      for (const produtoId of todosProdutosIds) {
        await this.logService.criarLog(
          'Produto',
          produtoId,
          'INATIVAR',
          usuario,
        );
      }
    }

    return { message: 'Categoria inativada com sucesso' };
  }

  async remove(id: number, usuario: string) {
    const categoria = await this.findOne(id);

    // Verificar se há produtos associados
    const produtos = await this.prisma.produto.findMany({
      where: { categoriaId: id },
    });

    if (produtos.length > 0) {
      throw new BadRequestException(
        'Não é possível excluir categoria com produtos associados',
      );
    }

    // A exclusão em cascata das subcategorias será feita automaticamente pelo Prisma
    // devido ao onDelete: Cascade configurado no schema
    await this.prisma.categoria.delete({
      where: { id },
    });

    await this.logService.criarLog('Categoria', id, 'DELETE', usuario);

    return { message: 'Categoria excluída com sucesso' };
  }

  async findAtivas() {
    return this.findAll(true);
  }
}


