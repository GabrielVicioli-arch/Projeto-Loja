import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { ProdutoService } from '../produto/produto.service';
import { LogService } from '../log/log.service';

@Injectable()
export class DashboardService {
  constructor(
    private prisma: PrismaService,
    private produtoService: ProdutoService,
    private logService: LogService,
  ) {}

  async getSummary() {
    const totalProdutos = await this.prisma.produto.count();
    const produtosAtivos = await this.prisma.produto.count({
      where: { status: true },
    });
    const produtosInativos = totalProdutos - produtosAtivos;
    const totalCategorias = await this.prisma.categoria.count();
    const totalLojas = await this.prisma.loja.count();
    const produtosSemEstoque = await this.produtoService.getProdutosSemEstoque();
    
    // Contar produtos com preço promocional ativo (precoPromocional não nulo e menor que preco)
    // Como o Prisma não permite comparar campos diretamente, vamos buscar e filtrar
    const produtosComPromocao = await this.prisma.produto.findMany({
      where: {
        precoPromocional: {
          not: null,
        },
      },
      select: {
        id: true,
        preco: true,
        precoPromocional: true,
      },
    });
    
    const produtosComPrecoPromocional = produtosComPromocao.filter(
      (p) => p.precoPromocional !== null && p.precoPromocional < p.preco
    ).length;

    return {
      produtos: {
        total: totalProdutos,
        ativos: produtosAtivos,
        inativos: produtosInativos,
      },
      categorias: {
        total: totalCategorias,
      },
      lojas: {
        total: totalLojas,
      },
      produtosSemEstoque: produtosSemEstoque.length,
      produtosComPrecoPromocional: produtosComPrecoPromocional,
    };
  }

  async getAlerts() {
    const alertas = [];

    // Produtos sem estoque
    const produtosSemEstoque = await this.produtoService.getProdutosSemEstoque();
    if (produtosSemEstoque.length > 0) {
      alertas.push({
        tipo: 'ESTOQUE',
        severidade: 'ALTA',
        mensagem: `${produtosSemEstoque.length} produto(s) sem estoque`,
        count: produtosSemEstoque.length,
      });
    }

    // Categorias inativas com produtos
    const categoriasInativas = await this.prisma.categoria.findMany({
      where: { status: false },
      include: {
        _count: {
          select: { produtos: true },
        },
      },
    });

    const categoriasInativasComProdutos = categoriasInativas.filter(
      (cat) => cat._count.produtos > 0,
    );

    if (categoriasInativasComProdutos.length > 0) {
      alertas.push({
        tipo: 'CATEGORIA',
        severidade: 'MEDIA',
        mensagem: `${categoriasInativasComProdutos.length} categoria(s) inativa(s) com produtos`,
        count: categoriasInativasComProdutos.length,
      });
    }

    // Produtos sem imagens (todos os produtos, ativos e inativos)
    const produtosSemImagens = await this.prisma.produto.findMany({
      where: {
        imagens: {
          none: {},
        },
      },
    });

    if (produtosSemImagens.length > 0) {
      alertas.push({
        tipo: 'IMAGEM',
        severidade: 'MEDIA',
        mensagem: `${produtosSemImagens.length} produto(s) sem imagens`,
        count: produtosSemImagens.length,
      });
    }

    // Estoque crítico (quantidade < 10)
    const estoquesCriticos = await this.prisma.estoque.findMany({
      where: {
        quantidade: {
          lt: 10,
        },
      },
      include: {
        produto: {
          select: {
            id: true,
            nome: true,
            status: true,
          },
        },
      },
    });

    // Filtrar apenas produtos ativos com estoque crítico
    const produtosComEstoqueCritico = estoquesCriticos.filter(
      (estoque) => estoque.produto.status === true,
    );

    // Agrupar por produto para contar quantos produtos únicos têm estoque crítico
    const produtosUnicosComEstoqueCritico = new Set(
      produtosComEstoqueCritico.map((estoque) => estoque.produtoId),
    );

    if (produtosUnicosComEstoqueCritico.size > 0) {
      alertas.push({
        tipo: 'ESTOQUE',
        severidade: 'ALTA',
        mensagem: `${produtosUnicosComEstoqueCritico.size} produto(s) com estoque crítico`,
        count: produtosUnicosComEstoqueCritico.size,
      });
    }

    return alertas;
  }

  async getLogs(limit: number = 50) {
    return this.logService.buscarLogs();
  }

  async search(q: string, tipo?: string) {
    const termoBusca = q.toLowerCase();
    const tipoBusca = tipo || 'all';

    const resultado: any = {
      produtos: [],
      categorias: [],
      lojas: [],
    };

    // Buscar produtos (todos ou apenas ativos)
    if (tipoBusca === 'all' || tipoBusca === 'produtos' || tipoBusca === 'produtos-ativos') {
      const whereProduto: any = {
        OR: [
          { nome: { contains: termoBusca, mode: 'insensitive' } },
          { descricao: { contains: termoBusca, mode: 'insensitive' } },
          { sku: { contains: termoBusca, mode: 'insensitive' } },
        ],
      };

      // Se for busca de produtos ativos, adicionar filtro de status
      if (tipoBusca === 'produtos-ativos') {
        whereProduto.status = true;
      }

      resultado.produtos = await this.prisma.produto.findMany({
        where: whereProduto,
        include: {
          categoria: true,
        },
        take: 10,
      });
    }

    // Buscar categorias
    if (tipoBusca === 'all' || tipoBusca === 'categorias') {
      resultado.categorias = await this.prisma.categoria.findMany({
        where: {
          OR: [
            { nome: { contains: termoBusca, mode: 'insensitive' } },
            { descricao: { contains: termoBusca, mode: 'insensitive' } },
          ],
        },
        take: 10,
      });
    }

    // Buscar lojas
    if (tipoBusca === 'all' || tipoBusca === 'lojas') {
      resultado.lojas = await this.prisma.loja.findMany({
        where: {
          nome: { contains: termoBusca, mode: 'insensitive' },
        },
        take: 10,
      });
    }

    return resultado;
  }
}







