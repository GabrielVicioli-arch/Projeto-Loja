import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateEstoqueDto } from './dto/create-estoque.dto';
import { UpdateEstoqueDto } from './dto/update-estoque.dto';

@Injectable()
export class EstoqueService {
  constructor(private prisma: PrismaService) {}

  async create(createEstoqueDto: CreateEstoqueDto) {
    // Verificar se produto existe
    const produto = await this.prisma.produto.findUnique({
      where: { id: createEstoqueDto.produtoId },
    });

    if (!produto) {
      throw new NotFoundException('Produto não encontrado');
    }

    // Verificar se todas as lojas existem
    for (const lojaId of createEstoqueDto.lojaIds) {
      const loja = await this.prisma.loja.findUnique({
        where: { id: lojaId },
      });
      if (!loja) {
        throw new NotFoundException(`Loja com ID ${lojaId} não encontrada`);
      }
    }

    // Normalizar cores e tamanhos (trim e formatação)
    const coresNormalizadas = createEstoqueDto.cores.map(cor => 
      cor.trim().charAt(0).toUpperCase() + cor.trim().slice(1).toLowerCase()
    );
    const tamanhosNormalizados = createEstoqueDto.tamanhos.map(tamanho => {
      const t = tamanho.trim();
      return t.toUpperCase() === t && ['PP', 'P', 'M', 'G', 'GG'].includes(t.toUpperCase())
        ? t.toUpperCase()
        : t;
    });

    // Converter lojaIds para strings para o array
    const lojaIdsStrings = createEstoqueDto.lojaIds.map(id => id.toString());

    // Sempre criar uma nova linha de estoque
    return this.prisma.estoque.create({
      data: {
        produtoId: createEstoqueDto.produtoId,
        lojaIds: lojaIdsStrings,
        cores: coresNormalizadas,
        tamanhos: tamanhosNormalizados,
        quantidade: createEstoqueDto.quantidade,
      },
    });
  }

  async findAll(filtros?: {
    produtoId?: number;
    lojaId?: number;
  }) {
    let where: any = {};
    
    if (filtros?.produtoId) {
      where.produtoId = filtros.produtoId;
    }

    const estoques = await this.prisma.estoque.findMany({
      where,
      include: {
        produto: true,
      },
    });

    // Se filtrar por lojaId, filtrar no resultado
    if (filtros?.lojaId) {
      return estoques.filter(estoque => 
        estoque.lojaIds.includes(filtros.lojaId!.toString())
      );
    }

    // Buscar informações das lojas para cada estoque
    const estoquesComLojas = await Promise.all(
      estoques.map(async (estoque) => {
        const lojas = await this.prisma.loja.findMany({
          where: {
            id: {
              in: estoque.lojaIds.map(id => parseInt(id)),
            },
          },
        });
        return {
          ...estoque,
          lojas: lojas,
          lojaIds: estoque.lojaIds.map(id => parseInt(id)),
        };
      })
    );

    return estoquesComLojas;
  }

  async findByProduto(produtoId: number) {
    const estoque = await this.prisma.estoque.findFirst({
      where: { produtoId },
    });
    
    if (!estoque) {
      return [];
    }

    // Buscar informações das lojas
    const lojas = await this.prisma.loja.findMany({
      where: {
        id: {
          in: estoque.lojaIds.map(id => parseInt(id)),
        },
      },
    });

    // Retornar formato compatível com o frontend
    return [{
      ...estoque,
      lojas: lojas,
      lojaIds: estoque.lojaIds.map(id => parseInt(id)),
    }];
  }

  async findByLoja(lojaId: number) {
    // Buscar estoques que contêm o lojaId no array lojaIds
    const todosEstoques = await this.prisma.estoque.findMany({
      include: {
        produto: true,
      },
    });

    // Filtrar estoques que contêm o lojaId
    return todosEstoques.filter(estoque => 
      estoque.lojaIds.includes(lojaId.toString())
    );
  }

  async findOne(id: number) {
    const estoque = await this.prisma.estoque.findUnique({
      where: { id },
      include: {
        produto: true,
      },
    });

    if (!estoque) {
      throw new NotFoundException('Estoque não encontrado');
    }

    // Buscar informações das lojas
    const lojas = await this.prisma.loja.findMany({
      where: {
        id: {
          in: estoque.lojaIds.map(id => parseInt(id)),
        },
      },
    });

    return {
      ...estoque,
      lojas: lojas,
      lojaIds: estoque.lojaIds.map(id => parseInt(id)),
    };
  }

  async update(id: number, updateEstoqueDto: UpdateEstoqueDto) {
    const estoqueExistente = await this.prisma.estoque.findUnique({
      where: { id },
    });

    if (!estoqueExistente) {
      throw new NotFoundException('Estoque não encontrado');
    }

    const produtoId = estoqueExistente.produtoId;

    const data: any = {};

    if (updateEstoqueDto.lojaIds) {
      // lojaIds já vem como string[] do DTO
      data.lojaIds = updateEstoqueDto.lojaIds;
    }

    if (updateEstoqueDto.cores) {
      data.cores = updateEstoqueDto.cores.map(cor => 
        cor.trim().charAt(0).toUpperCase() + cor.trim().slice(1).toLowerCase()
      );
    }

    if (updateEstoqueDto.tamanhos) {
      data.tamanhos = updateEstoqueDto.tamanhos.map(tamanho => {
        const t = tamanho.trim();
        return t.toUpperCase() === t && ['PP', 'P', 'M', 'G', 'GG'].includes(t.toUpperCase())
          ? t.toUpperCase()
          : t;
      });
    }

    if (updateEstoqueDto.quantidade !== undefined) {
      data.quantidade = updateEstoqueDto.quantidade;
    }

    await this.prisma.estoque.update({
      where: { id },
      data,
    });

    // Verificar se o produto ainda tem estoque em lojas ativas após a atualização
    const produtoDesativado = await this.verificarEdesativarProdutoSemEstoque(produtoId);

    const estoque = await this.findOne(id);
    
    // Retornar estoque com informação sobre desativação automática do produto
    return {
      ...estoque,
      produtoDesativadoAutomaticamente: produtoDesativado,
    };
  }

  async remove(id: number) {
    const estoque = await this.findOne(id);
    const produtoId = estoque.produtoId;

    await this.prisma.estoque.delete({
      where: { id },
    });

    // Verificar se o produto ainda tem estoque em lojas ativas após a remoção
    const produtoDesativado = await this.verificarEdesativarProdutoSemEstoque(produtoId);

    return { 
      message: 'Estoque removido com sucesso',
      produtoDesativadoAutomaticamente: produtoDesativado,
    };
  }

  private async verificarEdesativarProdutoSemEstoque(produtoId: number): Promise<boolean> {
    const produto = await this.prisma.produto.findUnique({
      where: { id: produtoId },
      include: {
        estoques: true,
      },
    });

    if (!produto || !produto.status) {
      return false; // Produto não existe ou já está inativo
    }

    // Buscar lojas ativas
    const lojasAtivas = await this.prisma.loja.findMany({
      where: { status: true },
    });
    const lojasAtivasIds = lojasAtivas.map((l) => l.id.toString());

    // Verificar se há pelo menos um estoque com quantidade > 0 em loja ativa
    const temEstoqueEmLojaAtiva = produto.estoques.some((estoque) => {
      const temLojaAtiva = estoque.lojaIds.some((lojaId) =>
        lojasAtivasIds.includes(lojaId),
      );
      return temLojaAtiva && estoque.quantidade > 0;
    });

    // Se não tiver estoque em loja ativa, desativar o produto
    if (!temEstoqueEmLojaAtiva) {
      await this.prisma.produto.update({
        where: { id: produtoId },
        data: { status: false },
      });
      return true; // Produto foi desativado
    }

    return false; // Produto não foi desativado
  }

  async getTotalEstoqueProduto(produtoId: number): Promise<number> {
    const estoques = await this.prisma.estoque.findMany({
      where: { produtoId },
    });

    return estoques.reduce((total, estoque) => total + estoque.quantidade, 0);
  }

  async removeAllByProduto(produtoId: number) {
    const deleted = await this.prisma.estoque.deleteMany({
      where: { produtoId },
    });

    // Verificar se o produto ainda tem estoque em lojas ativas após a remoção
    const produtoDesativado = await this.verificarEdesativarProdutoSemEstoque(produtoId);

    return { 
      message: `${deleted.count} estoque(s) removido(s) com sucesso`,
      count: deleted.count,
      produtoDesativadoAutomaticamente: produtoDesativado,
    };
  }

  async findFirstByProduto(produtoId: number) {
    return this.prisma.estoque.findFirst({
      where: { produtoId },
    });
  }

  async updateOrCreateByProduto(produtoId: number, createEstoqueDto: CreateEstoqueDto) {
    // Verificar se já existe algum estoque para este produto
    const estoqueExistente = await this.findFirstByProduto(produtoId);
    
    if (estoqueExistente) {
      // Se existe, atualizar o estoque existente
      // Normalizar cores e tamanhos
      const coresNormalizadas = createEstoqueDto.cores.map(cor => 
        cor.trim().charAt(0).toUpperCase() + cor.trim().slice(1).toLowerCase()
      );
      const tamanhosNormalizados = createEstoqueDto.tamanhos.map(tamanho => {
        const t = tamanho.trim();
        return t.toUpperCase() === t && ['PP', 'P', 'M', 'G', 'GG'].includes(t.toUpperCase())
          ? t.toUpperCase()
          : t;
      });
      const lojaIdsStrings = createEstoqueDto.lojaIds.map(id => id.toString());

      return this.update(estoqueExistente.id, {
        lojaIds: lojaIdsStrings,
        cores: coresNormalizadas,
        tamanhos: tamanhosNormalizados,
        quantidade: createEstoqueDto.quantidade,
      } as UpdateEstoqueDto);
    } else {
      // Se não existe, criar novo
      return this.create(createEstoqueDto);
    }
  }
}


