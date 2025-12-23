import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-vitrine',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="vitrine-container">
      <h1>Vitrine de Produtos</h1>
      
      <div *ngIf="carregando" class="loading">
        <p>Carregando produtos...</p>
      </div>

      <div *ngIf="!carregando && produtos.length === 0" class="sem-produtos">
        <p>Nenhum produto ativo disponível no momento.</p>
      </div>

      <div *ngIf="!carregando && produtos.length > 0" class="produtos-grid">
        <div *ngFor="let produto of produtos" class="produto-card">
          <div class="produto-imagem-container">
            <!-- Produto com uma única imagem -->
            <div *ngIf="produto.imagens && produto.imagens.length === 1" class="imagem-simples">
              <img [src]="'http://localhost:3000' + produto.imagens[0].url" 
                   [alt]="produto.nome"
                   class="produto-imagem">
            </div>
            
            <!-- Produto com múltiplas imagens - Carrossel -->
            <div *ngIf="produto.imagens && produto.imagens.length > 1" class="carrossel-container">
              <img [src]="'http://localhost:3000' + produto.imagens[getImagemAtual(produto)].url" 
                   [alt]="produto.nome"
                   class="produto-imagem">
              
              <!-- Botões de navegação -->
              <button class="carrossel-btn prev" 
                      (click)="imagemAnterior(produto, $event)"
                      title="Imagem anterior">
                ‹
              </button>
              <button class="carrossel-btn next" 
                      (click)="proximaImagem(produto, $event)"
                      title="Próxima imagem">
                ›
              </button>
              
              <!-- Indicador de posição -->
              <div class="carrossel-indicador">
                {{ getImagemAtual(produto) + 1 }} / {{ produto.imagens.length }}
              </div>
            </div>
            
            <!-- Produto sem imagem -->
            <div *ngIf="!produto.imagens || produto.imagens.length === 0" class="sem-imagem">
              <span>Sem imagem</span>
            </div>
            
            <!-- Badge de desconto -->
            <div *ngIf="calcularDesconto(produto) > 0" class="badge-desconto">
              -{{ calcularDesconto(produto) }}%
            </div>
          </div>
          
          <div class="produto-info">
            <h3 class="produto-nome">{{ produto.nome }}</h3>
            <p class="produto-descricao">{{ produto.descricao }}</p>
            
            <div class="produto-preco">
              <span *ngIf="produto.precoPromocional && produto.precoPromocional < produto.preco" 
                    class="preco-original">
                R$ {{ formatarPreco(produto.preco) }}
              </span>
              <span class="preco-atual" [ngClass]="{'preco-promocional': produto.precoPromocional && produto.precoPromocional < produto.preco}">
                R$ {{ formatarPreco(produto.precoPromocional && produto.precoPromocional < produto.preco ? produto.precoPromocional : produto.preco) }}
              </span>
            </div>

            <!-- Informações da Loja -->
            <div *ngIf="getLojasDoProduto(produto).length > 0" class="produto-lojas">
              <div class="lojas-header">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
                  <circle cx="12" cy="10" r="3"/>
                </svg>
                <span>Disponível em:</span>
              </div>
              <div *ngFor="let loja of getLojasDoProduto(produto)" class="loja-info">
                <div class="loja-nome-tipo">
                  <span class="loja-nome">{{ loja.nome }}</span>
                  <span class="loja-tipo" [ngClass]="{'tipo-online': loja.tipo === 'ONLINE', 'tipo-fisica': loja.tipo === 'FISICA'}">
                    {{ loja.tipo === 'ONLINE' ? 'Online' : 'Física' }}
                  </span>
                </div>
                <div *ngIf="loja.endereco && loja.tipo === 'FISICA'" class="loja-endereco">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
                    <circle cx="12" cy="10" r="3"/>
                  </svg>
                  <span>{{ loja.endereco }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .vitrine-container {
      padding: 32px 24px;
      max-width: 1400px;
      margin: 0 auto;
    }

    .vitrine-container h1 {
      margin-bottom: 40px;
      font-size: 42px;
      font-weight: 700;
      text-align: center;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
      position: relative;
    }

    .vitrine-container h1::after {
      content: '';
      position: absolute;
      bottom: -12px;
      left: 50%;
      transform: translateX(-50%);
      width: 80px;
      height: 4px;
      background: linear-gradient(90deg, #667eea 0%, #764ba2 100%);
      border-radius: 2px;
    }

    .loading, .sem-produtos {
      text-align: center;
      padding: 80px 20px;
      color: #718096;
      font-size: 18px;
    }

    .loading {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 20px;
    }

    .loading::before {
      content: '';
      width: 50px;
      height: 50px;
      border: 4px solid #e2e8f0;
      border-top-color: #667eea;
      border-radius: 50%;
      animation: spin 1s linear infinite;
    }

    @keyframes spin {
      to { transform: rotate(360deg); }
    }

    .produtos-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
      gap: 32px;
      padding: 20px 0;
    }

    .produto-card {
      background: white;
      border-radius: 24px;
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
      overflow: hidden;
      transition: all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
      cursor: pointer;
      border: 1px solid rgba(0, 0, 0, 0.05);
      position: relative;
    }

    .produto-card::before {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      height: 4px;
      background: linear-gradient(90deg, #667eea 0%, #764ba2 100%);
      transform: scaleX(0);
      transition: transform 0.4s ease;
    }

    .produto-card:hover::before {
      transform: scaleX(1);
    }

    .produto-card:hover {
      transform: translateY(-12px) scale(1.02);
      box-shadow: 0 12px 40px rgba(102, 126, 234, 0.2);
    }

    .produto-imagem-container {
      position: relative;
      width: 100%;
      height: 320px;
      overflow: hidden;
      background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
    }

    .imagem-simples {
      width: 100%;
      height: 100%;
    }

    .carrossel-container {
      position: relative;
      width: 100%;
      height: 100%;
    }

    .produto-imagem {
      width: 100%;
      height: 100%;
      object-fit: cover;
      transition: transform 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275);
    }

    .produto-card:hover .produto-imagem {
      transform: scale(1.1);
    }

    .carrossel-btn {
      position: absolute;
      top: 50%;
      transform: translateY(-50%);
      background: rgba(255, 255, 255, 0.95);
      backdrop-filter: blur(10px);
      border: 2px solid rgba(255, 255, 255, 0.5);
      border-radius: 50%;
      width: 44px;
      height: 44px;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      font-size: 24px;
      font-weight: bold;
      color: #667eea;
      z-index: 10;
      transition: all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275);
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
      opacity: 0;
    }

    .produto-card:hover .carrossel-btn {
      opacity: 1;
    }

    .carrossel-btn:hover {
      background: white;
      transform: translateY(-50%) scale(1.15);
      box-shadow: 0 6px 20px rgba(102, 126, 234, 0.3);
      color: #764ba2;
    }

    .carrossel-btn.prev {
      left: 16px;
    }

    .carrossel-btn.next {
      right: 16px;
    }

    .carrossel-indicador {
      position: absolute;
      bottom: 16px;
      left: 50%;
      transform: translateX(-50%);
      background: rgba(0, 0, 0, 0.75);
      backdrop-filter: blur(10px);
      color: white;
      padding: 6px 16px;
      border-radius: 20px;
      font-size: 12px;
      font-weight: 700;
      z-index: 10;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
      letter-spacing: 0.5px;
    }

    .sem-imagem {
      width: 100%;
      height: 100%;
      display: flex;
      align-items: center;
      justify-content: center;
      color: #a0aec0;
      font-size: 16px;
      background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
      font-weight: 500;
    }

    .badge-desconto {
      position: absolute;
      top: 16px;
      right: 16px;
      background: linear-gradient(135deg, #eb3349 0%, #f45c43 100%);
      color: white;
      padding: 8px 16px;
      border-radius: 24px;
      font-weight: 700;
      font-size: 14px;
      box-shadow: 0 4px 12px rgba(235, 51, 73, 0.4);
      z-index: 10;
      animation: pulse-badge 2s infinite;
      letter-spacing: 0.5px;
    }

    @keyframes pulse-badge {
      0%, 100% { transform: scale(1); }
      50% { transform: scale(1.05); }
    }

    .produto-info {
      padding: 24px;
    }

    .produto-nome {
      margin: 0 0 12px 0;
      color: #1a202c;
      font-size: 20px;
      font-weight: 700;
      line-height: 1.4;
      min-height: 56px;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }

    .produto-descricao {
      margin: 0 0 20px 0;
      color: #718096;
      font-size: 14px;
      line-height: 1.6;
      display: -webkit-box;
      -webkit-line-clamp: 3;
      -webkit-box-orient: vertical;
      overflow: hidden;
      text-overflow: ellipsis;
      min-height: 67px;
    }

    .produto-preco {
      display: flex;
      align-items: baseline;
      gap: 12px;
      flex-wrap: wrap;
    }

    .preco-original {
      color: #a0aec0;
      text-decoration: line-through;
      font-size: 16px;
      font-weight: 500;
    }

    .preco-atual {
      color: #2d3748;
      font-size: 28px;
      font-weight: 700;
      background: linear-gradient(135deg, #2d3748 0%, #4a5568 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
    }

    .preco-promocional {
      background: linear-gradient(135deg, #eb3349 0%, #f45c43 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
    }

    .produto-lojas {
      margin-top: 20px;
      padding-top: 20px;
      border-top: 1px solid #e2e8f0;
    }

    .lojas-header {
      display: flex;
      align-items: center;
      gap: 8px;
      margin-bottom: 12px;
      font-size: 13px;
      font-weight: 600;
      color: #4a5568;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .lojas-header svg {
      color: #667eea;
    }

    .loja-info {
      margin-bottom: 12px;
      padding: 12px;
      background: linear-gradient(135deg, #f7fafc 0%, #edf2f7 100%);
      border-radius: 12px;
      border: 1px solid #e2e8f0;
      transition: all 0.3s ease;
    }

    .loja-info:hover {
      background: linear-gradient(135deg, #edf2f7 0%, #e2e8f0 100%);
      transform: translateX(4px);
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
    }

    .loja-info:last-child {
      margin-bottom: 0;
    }

    .loja-nome-tipo {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 8px;
      gap: 12px;
    }

    .loja-nome {
      font-weight: 600;
      color: #2d3748;
      font-size: 14px;
      flex: 1;
    }

    .loja-tipo {
      padding: 4px 10px;
      border-radius: 12px;
      font-size: 11px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      white-space: nowrap;
    }

    .tipo-online {
      background: linear-gradient(135deg, #cfe2ff 0%, #b6d4fe 100%);
      color: #084298;
      box-shadow: 0 2px 4px rgba(8, 66, 152, 0.1);
    }

    .tipo-fisica {
      background: linear-gradient(135deg, #d1e7dd 0%, #badbcc 100%);
      color: #0f5132;
      box-shadow: 0 2px 4px rgba(15, 81, 50, 0.1);
    }

    .loja-endereco {
      display: flex;
      align-items: center;
      gap: 6px;
      font-size: 12px;
      color: #718096;
      padding-top: 8px;
      border-top: 1px solid #e2e8f0;
    }

    .loja-endereco svg {
      color: #a0aec0;
      flex-shrink: 0;
    }

    @media (max-width: 768px) {
      .produtos-grid {
        grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
        gap: 24px;
      }

      .vitrine-container h1 {
        font-size: 32px;
      }

      .carrossel-btn {
        opacity: 1;
        width: 36px;
        height: 36px;
        font-size: 20px;
      }
    }
  `],
})
export class VitrineComponent implements OnInit {
  produtos: any[] = [];
  carregando = true;
  imagemAtualPorProduto: { [key: number]: number } = {};

  constructor(private apiService: ApiService) {}

  ngOnInit() {
    this.carregarProdutos();
  }

  carregarProdutos() {
    this.carregando = true;
    this.apiService.getProdutos({ status: true }).subscribe({
      next: (produtos: any[]) => {
        // Filtrar produtos que têm estoque em pelo menos uma loja ativa
        this.produtos = produtos.filter(produto => this.temEstoqueEmLojaAtiva(produto));
        // Inicializar índice de imagem para cada produto
        this.produtos.forEach(produto => {
          if (produto.imagens && produto.imagens.length > 0) {
            this.imagemAtualPorProduto[produto.id] = 0;
          }
        });
        this.carregando = false;
      },
      error: (error) => {
        console.error('Erro ao carregar produtos:', error);
        this.carregando = false;
      },
    });
  }

  temEstoqueEmLojaAtiva(produto: any): boolean {
    // Se não tiver estoques, não pode aparecer na vitrine
    if (!produto.estoques || produto.estoques.length === 0) {
      return false;
    }

    // Verificar se há pelo menos um estoque com quantidade > 0 em loja ativa
    return produto.estoques.some((estoque: any) => {
      // Verificar se o estoque tem quantidade > 0
      if (!estoque.quantidade || estoque.quantidade <= 0) {
        return false;
      }

      // Verificar se o estoque está associado a pelo menos uma loja ativa
      if (!estoque.lojas || estoque.lojas.length === 0) {
        return false;
      }

      // Verificar se pelo menos uma loja está ativa
      return estoque.lojas.some((loja: any) => loja.status === true);
    });
  }

  getImagemAtual(produto: any): number {
    return this.imagemAtualPorProduto[produto.id] || 0;
  }

  proximaImagem(produto: any, event: Event) {
    event.stopPropagation();
    if (produto.imagens && produto.imagens.length > 0) {
      const indiceAtual = this.getImagemAtual(produto);
      const proximoIndice = (indiceAtual + 1) % produto.imagens.length;
      this.imagemAtualPorProduto[produto.id] = proximoIndice;
    }
  }

  imagemAnterior(produto: any, event: Event) {
    event.stopPropagation();
    if (produto.imagens && produto.imagens.length > 0) {
      const indiceAtual = this.getImagemAtual(produto);
      const anteriorIndice = indiceAtual === 0 ? produto.imagens.length - 1 : indiceAtual - 1;
      this.imagemAtualPorProduto[produto.id] = anteriorIndice;
    }
  }


  calcularDesconto(produto: any): number {
    if (produto.precoPromocional && produto.precoPromocional < produto.preco) {
      const desconto = ((produto.preco - produto.precoPromocional) / produto.preco) * 100;
      return Math.round(desconto);
    }
    return 0;
  }

  formatarPreco(preco: number): string {
    return preco.toFixed(2).replace('.', ',');
  }

  getLojasDoProduto(produto: any): any[] {
    if (!produto.estoques || produto.estoques.length === 0) {
      return [];
    }
    
    // Obter lojas únicas do produto (pode ter estoque em múltiplas lojas)
    // Apenas lojas ativas com estoque > 0
    const lojasMap = new Map();
    produto.estoques.forEach((estoque: any) => {
      // Verificar se o estoque tem quantidade > 0 e lojas associadas
      if (estoque.quantidade > 0 && estoque.lojas && estoque.lojas.length > 0) {
        estoque.lojas.forEach((loja: any) => {
          // Apenas lojas ativas
          if (loja.status && !lojasMap.has(loja.id)) {
            lojasMap.set(loja.id, loja);
          }
        });
      }
    });
    
    return Array.from(lojasMap.values());
  }
}

