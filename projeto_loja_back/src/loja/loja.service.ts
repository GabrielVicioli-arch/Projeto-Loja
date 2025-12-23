import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { LogService } from '../log/log.service';
import { CreateLojaDto } from './dto/create-loja.dto';
import { UpdateLojaDto } from './dto/update-loja.dto';

@Injectable()
export class LojaService {
  constructor(
    private prisma: PrismaService,
    private logService: LogService,
  ) {}

  async create(createLojaDto: CreateLojaDto, usuario: string) {
    if (
      createLojaDto.tipo !== 'FISICA' &&
      createLojaDto.tipo !== 'ONLINE'
    ) {
      throw new BadRequestException('Tipo deve ser FISICA ou ONLINE');
    }

    const loja = await this.prisma.loja.create({
      data: {
        nome: createLojaDto.nome,
        tipo: createLojaDto.tipo,
        endereco: createLojaDto.endereco,
        horarioFuncionamento: createLojaDto.horarioFuncionamento,
        status: createLojaDto.status ?? true,
      },
    });

    await this.logService.criarLog('Loja', loja.id, 'CREATE', usuario);

    return loja;
  }

  async findAll(apenasAtivas: boolean = false) {
    const where = apenasAtivas ? { status: true } : {};
    return this.prisma.loja.findMany({
      where,
      orderBy: { nome: 'asc' },
    });
  }

  async findOne(id: number) {
    const loja = await this.prisma.loja.findUnique({
      where: { id },
    });

    if (!loja) {
      throw new NotFoundException('Loja não encontrada');
    }

    // Buscar estoques que contêm esta loja no array lojaIds
    const estoques = await this.prisma.estoque.findMany({
      where: {
        lojaIds: {
          has: id.toString(),
        },
      },
      include: {
        produto: true,
      },
    });

    return {
      ...loja,
      estoques,
    };
  }

  async update(id: number, updateLojaDto: UpdateLojaDto, usuario: string) {
    await this.findOne(id);

    if (updateLojaDto.tipo) {
      if (
        updateLojaDto.tipo !== 'FISICA' &&
        updateLojaDto.tipo !== 'ONLINE'
      ) {
        throw new BadRequestException('Tipo deve ser FISICA ou ONLINE');
      }
    }

    const lojaAtualizada = await this.prisma.loja.update({
      where: { id },
      data: updateLojaDto,
    });

    await this.logService.criarLog('Loja', id, 'UPDATE', usuario);

    return lojaAtualizada;
  }

  async getProdutosVinculados(id: number) {
    // Buscar estoques que contêm esta loja
    const estoques = await this.prisma.estoque.findMany({
      where: {
        lojaIds: {
          has: id.toString(),
        },
      },
      include: {
        produto: true,
      },
    });

    // Extrair produtos únicos
    const produtosMap = new Map();
    estoques.forEach((estoque) => {
      if (!produtosMap.has(estoque.produtoId)) {
        produtosMap.set(estoque.produtoId, estoque.produto);
      }
    });

    return Array.from(produtosMap.values());
  }

  async inativar(id: number, usuario: string, transferirParaLojaId?: number) {
    const loja = await this.findOne(id);

    // Buscar estoques que contêm esta loja
    const estoquesComEstaLoja = await this.prisma.estoque.findMany({
      where: {
        lojaIds: {
          has: id.toString(),
        },
      },
    });

    // Se foi especificada uma loja para transferir, transferir os produtos
    if (transferirParaLojaId) {
      const lojaDestino = await this.prisma.loja.findUnique({
        where: { id: transferirParaLojaId },
      });

      if (!lojaDestino) {
        throw new NotFoundException('Loja de destino não encontrada');
      }

      if (!lojaDestino.status) {
        throw new BadRequestException('Loja de destino deve estar ativa');
      }

      // Para cada estoque, adicionar a loja destino se não estiver presente
      for (const estoque of estoquesComEstaLoja) {
        const lojaIdsAtualizados = estoque.lojaIds.filter(
          (lojaId) => lojaId !== id.toString(),
        );
        
        // Adicionar loja destino se não estiver presente
        if (!lojaIdsAtualizados.includes(transferirParaLojaId.toString())) {
          lojaIdsAtualizados.push(transferirParaLojaId.toString());
        }

        await this.prisma.estoque.update({
          where: { id: estoque.id },
          data: { lojaIds: lojaIdsAtualizados },
        });
      }
    } else {
      // Apenas remover esta loja dos arrays lojaIds dos estoques
      for (const estoque of estoquesComEstaLoja) {
        const lojaIdsAtualizados = estoque.lojaIds.filter(
          (lojaId) => lojaId !== id.toString(),
        );
        await this.prisma.estoque.update({
          where: { id: estoque.id },
          data: { lojaIds: lojaIdsAtualizados },
        });
      }
    }

    const lojaInativada = await this.prisma.loja.update({
      where: { id },
      data: { status: false },
    });

    await this.logService.criarLog('Loja', id, 'INATIVAR', usuario);

    return lojaInativada;
  }

  async remove(id: number, usuario: string) {
    const loja = await this.findOne(id);

    // Remover esta loja dos arrays lojaIds dos estoques
    const estoquesComEstaLoja = await this.prisma.estoque.findMany({
      where: {
        lojaIds: {
          has: id.toString(),
        },
      },
    });

    // Atualizar cada estoque removendo esta loja do array
    for (const estoque of estoquesComEstaLoja) {
      const lojaIdsAtualizados = estoque.lojaIds.filter(
        (lojaId) => lojaId !== id.toString(),
      );
      await this.prisma.estoque.update({
        where: { id: estoque.id },
        data: { lojaIds: lojaIdsAtualizados },
      });
    }

    await this.prisma.loja.delete({
      where: { id },
    });

    await this.logService.criarLog('Loja', id, 'DELETE', usuario);

    return { message: 'Loja excluída com sucesso' };
  }

  async findAtivas() {
    return this.findAll(true);
  }
}


