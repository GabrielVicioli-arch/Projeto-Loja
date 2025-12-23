import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { LogService } from '../log/log.service';
import { CategoriaService } from '../categoria/categoria.service';
import { EstoqueService } from '../estoque/estoque.service';
import { CreateProdutoDto } from './dto/create-produto.dto';
import { UpdateProdutoDto } from './dto/update-produto.dto';

@Injectable()
export class ProdutoService {
  constructor(
    private prisma: PrismaService,
    private logService: LogService,
    private categoriaService: CategoriaService,
    private estoqueService: EstoqueService,
  ) {}

  async create(createProdutoDto: CreateProdutoDto, usuario: string) {
    // Validar SKU único
    const existeSku = await this.prisma.produto.findUnique({
      where: { sku: createProdutoDto.sku },
    });

    if (existeSku) {
      throw new ConflictException('SKU já existe');
    }

    // Validar categoria existe e está ativa
    const categoria = await this.prisma.categoria.findUnique({
      where: { id: createProdutoDto.categoriaId },
    });

    if (!categoria) {
      throw new NotFoundException('Categoria não encontrada');
    }

    if (!categoria.status) {
      throw new BadRequestException('Categoria inativa não pode ser usada');
    }

    // Validar subcategorias se fornecidas
    if (createProdutoDto.subcategoriaNivel1Id) {
      const subcat1 = await this.prisma.subcategoriaNivel1.findUnique({
        where: { id: createProdutoDto.subcategoriaNivel1Id },
      });

      if (!subcat1) {
        throw new NotFoundException('Subcategoria Nível 1 não encontrada');
      }

      if (!subcat1.status) {
        throw new BadRequestException('Subcategoria Nível 1 inativa não pode ser usada');
      }

      if (subcat1.categoriaId !== createProdutoDto.categoriaId) {
        throw new BadRequestException('Subcategoria Nível 1 deve pertencer à categoria selecionada');
      }
    }

    if (createProdutoDto.subcategoriaNivel2Id) {
      const subcat2 = await this.prisma.subcategoriaNivel2.findUnique({
        where: { id: createProdutoDto.subcategoriaNivel2Id },
        include: { subcategoriaNivel1: true },
      });

      if (!subcat2) {
        throw new NotFoundException('Subcategoria Nível 2 não encontrada');
      }

      if (!subcat2.status) {
        throw new BadRequestException('Subcategoria Nível 2 inativa não pode ser usada');
      }

      const subcat1Id = createProdutoDto.subcategoriaNivel1Id;
      if (!subcat1Id || subcat2.subcategoriaNivel1Id !== subcat1Id) {
        throw new BadRequestException('Subcategoria Nível 2 deve pertencer à Subcategoria Nível 1 selecionada');
      }
    }

    if (createProdutoDto.subcategoriaNivel3Id) {
      const subcat3 = await this.prisma.subcategoriaNivel3.findUnique({
        where: { id: createProdutoDto.subcategoriaNivel3Id },
        include: { subcategoriaNivel2: true },
      });

      if (!subcat3) {
        throw new NotFoundException('Subcategoria Nível 3 não encontrada');
      }

      if (!subcat3.status) {
        throw new BadRequestException('Subcategoria Nível 3 inativa não pode ser usada');
      }

      const subcat2Id = createProdutoDto.subcategoriaNivel2Id;
      if (!subcat2Id || subcat3.subcategoriaNivel2Id !== subcat2Id) {
        throw new BadRequestException('Subcategoria Nível 3 deve pertencer à Subcategoria Nível 2 selecionada');
      }
    }

    // Se status for true, validar se pode ser ativado (deve ter estoque)
    let statusFinal = createProdutoDto.status || false;
    if (statusFinal) {
      // Produto ainda não tem estoques na criação, então não pode ser ativado
      statusFinal = false;
    }

    // Criar produto com status false inicialmente (será validado depois quando tiver estoque)
    const produto = await this.prisma.produto.create({
      data: {
        nome: createProdutoDto.nome,
        descricao: createProdutoDto.descricao,
        sku: createProdutoDto.sku,
        codigoBarras: createProdutoDto.codigoBarras,
        preco: createProdutoDto.preco,
        precoPromocional: createProdutoDto.precoPromocional,
        status: statusFinal, // Sempre inicia como false se não tiver estoque
        categoriaId: createProdutoDto.categoriaId,
        subcategoriaNivel1Id: createProdutoDto.subcategoriaNivel1Id,
        subcategoriaNivel2Id: createProdutoDto.subcategoriaNivel2Id,
        subcategoriaNivel3Id: createProdutoDto.subcategoriaNivel3Id,
      },
    });

    await this.logService.criarLog('Produto', produto.id, 'CREATE', usuario);

    return produto;
  }

  async findAll(filtros?: { 
    categoriaId?: number; 
    subcategoriaNivel1Id?: number;
    subcategoriaNivel2Id?: number;
    subcategoriaNivel3Id?: number;
    status?: boolean 
  }) {
    const produtos = await this.prisma.produto.findMany({
      where: filtros,
      include: {
        categoria: true,
        subcategoriaNivel1: {
          include: { categoria: true },
        },
        subcategoriaNivel2: {
          include: {
            subcategoriaNivel1: {
              include: { categoria: true },
            },
          },
        },
        subcategoriaNivel3: {
          include: {
            subcategoriaNivel2: {
              include: {
                subcategoriaNivel1: {
                  include: { categoria: true },
                },
              },
            },
          },
        },
        imagens: true,
        estoques: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    // Adicionar informações das lojas para cada estoque
    const produtosComLojas = await Promise.all(
      produtos.map(async (produto) => {
        const estoquesComLojas = await Promise.all(
          produto.estoques.map(async (estoque) => {
            if (estoque.lojaIds && estoque.lojaIds.length > 0) {
              const lojas = await this.prisma.loja.findMany({
                where: {
                  id: {
                    in: estoque.lojaIds.map(id => parseInt(id)),
                  },
                },
                select: {
                  id: true,
                  nome: true,
                  tipo: true,
                  endereco: true,
                  status: true,
                },
              });
              return {
                ...estoque,
                lojas: lojas,
              };
            }
            return {
              ...estoque,
              lojas: [],
            };
          })
        );
        return {
          ...produto,
          estoques: estoquesComLojas,
        };
      })
    );

    return produtosComLojas;
  }

  async findOne(id: number) {
    const produto = await this.prisma.produto.findUnique({
      where: { id },
      include: {
        categoria: true,
        subcategoriaNivel1: {
          include: { categoria: true },
        },
        subcategoriaNivel2: {
          include: {
            subcategoriaNivel1: {
              include: { categoria: true },
            },
          },
        },
        subcategoriaNivel3: {
          include: {
            subcategoriaNivel2: {
              include: {
                subcategoriaNivel1: {
                  include: { categoria: true },
                },
              },
            },
          },
        },
        imagens: true,
        estoques: true,
      },
    });

    if (!produto) {
      throw new NotFoundException('Produto não encontrado');
    }

    // Adicionar informações das lojas para cada estoque
    const estoquesComLojas = await Promise.all(
      produto.estoques.map(async (estoque) => {
        if (estoque.lojaIds && estoque.lojaIds.length > 0) {
          const lojas = await this.prisma.loja.findMany({
            where: {
              id: {
                in: estoque.lojaIds.map(id => parseInt(id)),
              },
            },
            select: {
              id: true,
              nome: true,
              tipo: true,
              endereco: true,
              status: true,
            },
          });
          return {
            ...estoque,
            lojas: lojas,
          };
        }
        return {
          ...estoque,
          lojas: [],
        };
      })
    );

    // Calcular desconto percentual
    const produtoComDesconto = {
      ...produto,
      estoques: estoquesComLojas,
      percentualDesconto: produto.precoPromocional
        ? Math.round(
            ((produto.preco - produto.precoPromocional) / produto.preco) * 100,
          )
        : null,
    };

    return produtoComDesconto;
  }

  async update(
    id: number,
    updateProdutoDto: UpdateProdutoDto,
    usuario: string,
  ) {
    const produtoExistente = await this.findOne(id);

    // Validar SKU único (se está sendo alterado)
    if (updateProdutoDto.sku && updateProdutoDto.sku !== produtoExistente.sku) {
      const existeSku = await this.prisma.produto.findUnique({
        where: { sku: updateProdutoDto.sku },
      });

      if (existeSku) {
        throw new ConflictException('SKU já existe');
      }
    }

    // Validar categoria (se está sendo alterada)
    if (updateProdutoDto.categoriaId) {
      const categoria = await this.prisma.categoria.findUnique({
        where: { id: updateProdutoDto.categoriaId },
      });

      if (!categoria) {
        throw new NotFoundException('Categoria não encontrada');
      }

      if (!categoria.status) {
        throw new BadRequestException('Categoria inativa não pode ser usada');
      }
    }

    // Validar subcategorias (se estão sendo alteradas)
    if (updateProdutoDto.subcategoriaNivel1Id !== undefined) {
      if (updateProdutoDto.subcategoriaNivel1Id) {
        const subcat1 = await this.prisma.subcategoriaNivel1.findUnique({
          where: { id: updateProdutoDto.subcategoriaNivel1Id },
        });

        if (!subcat1) {
          throw new NotFoundException('Subcategoria Nível 1 não encontrada');
        }

        if (!subcat1.status) {
          throw new BadRequestException('Subcategoria Nível 1 inativa não pode ser usada');
        }

        const categoriaId = updateProdutoDto.categoriaId || produtoExistente.categoriaId;
        if (subcat1.categoriaId !== categoriaId) {
          throw new BadRequestException('Subcategoria Nível 1 deve pertencer à categoria selecionada');
        }
      }
    }

    if (updateProdutoDto.subcategoriaNivel2Id !== undefined) {
      if (updateProdutoDto.subcategoriaNivel2Id) {
        const subcat2 = await this.prisma.subcategoriaNivel2.findUnique({
          where: { id: updateProdutoDto.subcategoriaNivel2Id },
          include: { subcategoriaNivel1: true },
        });

        if (!subcat2) {
          throw new NotFoundException('Subcategoria Nível 2 não encontrada');
        }

        if (!subcat2.status) {
          throw new BadRequestException('Subcategoria Nível 2 inativa não pode ser usada');
        }

        const subcat1Id = updateProdutoDto.subcategoriaNivel1Id !== undefined 
          ? updateProdutoDto.subcategoriaNivel1Id 
          : produtoExistente.subcategoriaNivel1Id;
        if (!subcat1Id || subcat2.subcategoriaNivel1Id !== subcat1Id) {
          throw new BadRequestException('Subcategoria Nível 2 deve pertencer à Subcategoria Nível 1 selecionada');
        }
      }
    }

    if (updateProdutoDto.subcategoriaNivel3Id !== undefined) {
      if (updateProdutoDto.subcategoriaNivel3Id) {
        const subcat3 = await this.prisma.subcategoriaNivel3.findUnique({
          where: { id: updateProdutoDto.subcategoriaNivel3Id },
          include: { subcategoriaNivel2: true },
        });

        if (!subcat3) {
          throw new NotFoundException('Subcategoria Nível 3 não encontrada');
        }

        if (!subcat3.status) {
          throw new BadRequestException('Subcategoria Nível 3 inativa não pode ser usada');
        }

        const subcat2Id = updateProdutoDto.subcategoriaNivel2Id !== undefined 
          ? updateProdutoDto.subcategoriaNivel2Id 
          : produtoExistente.subcategoriaNivel2Id;
        if (!subcat2Id || subcat3.subcategoriaNivel2Id !== subcat2Id) {
          throw new BadRequestException('Subcategoria Nível 3 deve pertencer à Subcategoria Nível 2 selecionada');
        }
      }
    }


    // Preparar dados para atualização
    const data: any = { ...updateProdutoDto };
    
    // Se subcategoria nível 1 for removida, remover também nível 2 e 3
    if (updateProdutoDto.subcategoriaNivel1Id === null) {
      data.subcategoriaNivel2Id = null;
      data.subcategoriaNivel3Id = null;
    }

    // Se subcategoria nível 2 for removida, remover também nível 3
    if (updateProdutoDto.subcategoriaNivel2Id === null) {
      data.subcategoriaNivel3Id = null;
    }

    const produtoAtualizado = await this.prisma.produto.update({
      where: { id },
      data,
      include: {
        estoques: true,
      },
    });

    // Se o produto estiver ativo, verificar se ainda tem estoque em lojas ativas
    // Se não tiver, desativar automaticamente
    let produtoDesativado = false;
    if (produtoAtualizado.status) {
      const temEstoque = await this.validarAtivacao(id);
      if (!temEstoque) {
        await this.prisma.produto.update({
          where: { id },
          data: { status: false },
        });
        await this.logService.criarLog('Produto', id, 'INATIVAR', usuario);
        produtoDesativado = true;
      }
    }

    await this.logService.criarLog('Produto', id, 'UPDATE', usuario);

    // Buscar produto atualizado com todas as relações
    const produto = await this.findOne(id);
    
    // Retornar produto com informação sobre desativação automática
    return {
      ...produto,
      produtoDesativadoAutomaticamente: produtoDesativado,
    };
  }

  async validarAtivacao(id: number): Promise<boolean> {
    const produto = await this.prisma.produto.findUnique({
      where: { id },
      include: {
        categoria: true,
        subcategoriaNivel1: true,
        subcategoriaNivel2: true,
        subcategoriaNivel3: true,
        imagens: true,
        estoques: true,
      },
    });

    if (!produto) {
      return false;
    }

    // Validar que tem pelo menos 1 imagem
    if (!produto.imagens || produto.imagens.length === 0) {
      return false;
    }

    // Validar que categoria está ativa (obrigatória)
    if (!produto.categoria.status) {
      return false;
    }

    // Validar que subcategorias (se existirem) estão ativas
    if (produto.subcategoriaNivel1Id && produto.subcategoriaNivel1 && !produto.subcategoriaNivel1.status) {
      return false;
    }

    if (produto.subcategoriaNivel2Id && produto.subcategoriaNivel2 && !produto.subcategoriaNivel2.status) {
      return false;
    }

    if (produto.subcategoriaNivel3Id && produto.subcategoriaNivel3 && !produto.subcategoriaNivel3.status) {
      return false;
    }

    // Validar que tem estoque em pelo menos uma loja ativa
    // Buscar lojas ativas e verificar se alguma está no array lojaIds dos estoques
    const lojasAtivas = await this.prisma.loja.findMany({
      where: { status: true },
    });
    const lojasAtivasIds = lojasAtivas.map((l) => l.id.toString());

    const temEstoqueEmLojaAtiva = produto.estoques.some((estoque) => {
      const temLojaAtiva = estoque.lojaIds.some((lojaId) =>
        lojasAtivasIds.includes(lojaId),
      );
      return temLojaAtiva && estoque.quantidade > 0;
    });

    if (!temEstoqueEmLojaAtiva) {
      return false;
    }

    return true;
  }

  async ativar(id: number, usuario: string) {
    const podeAtivar = await this.validarAtivacao(id);

    if (!podeAtivar) {
      throw new BadRequestException(
        'Produto não pode ser ativado. Verifique: imagens, categoria ativa e estoque em lojas ativas',
      );
    }

    const produto = await this.prisma.produto.update({
      where: { id },
      data: { status: true },
    });

    await this.logService.criarLog('Produto', id, 'UPDATE', usuario);

    return produto;
  }

  async getLojasVinculadas(id: number) {
    const produto = await this.findOne(id);

    // Buscar estoque do produto
    const estoque = await this.prisma.estoque.findFirst({
      where: { produtoId: id },
    });

    if (!estoque || !estoque.lojaIds || estoque.lojaIds.length === 0) {
      return [];
    }

    // Buscar informações das lojas
    const lojasIds = estoque.lojaIds.map((id) => parseInt(id));
    const lojas = await this.prisma.loja.findMany({
      where: {
        id: {
          in: lojasIds,
        },
      },
      select: {
        id: true,
        nome: true,
        tipo: true,
        status: true,
      },
    });

    return lojas;
  }

  async inativar(id: number, usuario: string) {
    const produto = await this.prisma.produto.update({
      where: { id },
      data: { status: false },
    });

    await this.logService.criarLog('Produto', id, 'INATIVAR', usuario);

    return produto;
  }

  async remove(id: number, usuario: string) {
    const produto = await this.findOne(id);

    // Remover imagens e estoques serão removidos em cascade
    await this.prisma.produto.delete({
      where: { id },
    });

    await this.logService.criarLog('Produto', id, 'DELETE', usuario);

    return { message: 'Produto excluído com sucesso' };
  }

  async adicionarImagem(produtoId: number, url: string) {
    const produto = await this.findOne(produtoId);

    // Validar limite de imagens (máximo 8)
    const imagens = await this.prisma.imagemProduto.findMany({
      where: { produtoId },
    });

    if (imagens.length >= 8) {
      throw new BadRequestException('Produto já possui o máximo de 8 imagens');
    }

    return this.prisma.imagemProduto.create({
      data: {
        produtoId,
        url,
      },
    });
  }

  async removerImagem(id: number) {
    const imagem = await this.prisma.imagemProduto.findUnique({
      where: { id },
    });

    if (!imagem) {
      throw new NotFoundException('Imagem não encontrada');
    }

    // Validar que não é a última imagem
    const imagens = await this.prisma.imagemProduto.findMany({
      where: { produtoId: imagem.produtoId },
    });

    if (imagens.length === 1) {
      throw new BadRequestException(
        'Não é possível remover a última imagem do produto',
      );
    }

    await this.prisma.imagemProduto.delete({
      where: { id },
    });

    return { message: 'Imagem removida com sucesso' };
  }

  async getProdutosSemEstoque() {
    const produtos = await this.prisma.produto.findMany({
      include: {
        estoques: true,
      },
    });

    return produtos.filter((produto) => {
      const totalEstoque = produto.estoques.reduce(
        (sum, estoque) => sum + estoque.quantidade,
        0,
      );
      return totalEstoque === 0;
    });
  }
}

