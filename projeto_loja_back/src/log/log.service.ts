import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class LogService {
  constructor(private prisma: PrismaService) {}

  async criarLog(
    entidade: string,
    entidadeId: number,
    acao: string,
    usuario: string,
  ) {
    return this.prisma.log.create({
      data: {
        entidade,
        entidadeId,
        acao,
        usuario,
      },
    });
  }

  async buscarLogs(filtros?: { entidade?: string; acao?: string }) {
    return this.prisma.log.findMany({
      where: filtros,
      orderBy: { createdAt: 'desc' },
    });
  }
}








