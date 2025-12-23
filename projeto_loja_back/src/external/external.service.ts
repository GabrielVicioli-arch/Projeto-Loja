import { Injectable } from '@nestjs/common';

@Injectable()
export class ExternalService {
  // Mock da verificação de pedido ativo
  // Em produção, isso seria uma chamada HTTP real
  async verificarPedidoAtivo(productId: number): Promise<boolean> {
    // Simulação: produtos com ID par têm pedido ativo
    // Em produção, faria uma chamada HTTP:
    // const response = await firstValueFrom(
    //   this.httpService.get(`/external/orders/active/${productId}`)
    // );
    // return response.data.hasActiveOrder || false;

    // Mock simples para demonstração
    return productId % 2 === 0;
  }
}

