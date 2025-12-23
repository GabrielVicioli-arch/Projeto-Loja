import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, FormArray, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-produtos',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  template: `
    <div class="page-header">
      <h1>Produtos</h1>
      <button *ngIf="!filtrarPorUrl && !mostrarFormulario" 
              class="btn btn-primary" 
              (click)="abrirFormulario()">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <line x1="12" y1="5" x2="12" y2="19"/>
          <line x1="5" y1="12" x2="19" y2="12"/>
        </svg>
        Novo Produto
      </button>
    </div>

    <div class="card" *ngIf="!filtrarPorUrl && mostrarFormulario">
      <div class="card-header-form">
        <h2>{{ editingId ? 'Editar' : 'Novo' }} Produto</h2>
        <button class="btn-close-form" (click)="fecharFormulario()" title="Fechar">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="18" y1="6" x2="6" y2="18"/>
            <line x1="6" y1="6" x2="18" y2="18"/>
          </svg>
        </button>
      </div>
      <form [formGroup]="produtoForm" (ngSubmit)="salvar()">
        <div class="form-group">
          <label>Nome *</label>
          <input type="text" formControlName="nome" class="form-control" (input)="gerarSKUAutomatico()">
        </div>

        <div class="form-group">
          <label>Descrição *</label>
          <textarea formControlName="descricao" class="form-control"></textarea>
        </div>

        <div class="form-group">
          <label>SKU *</label>
          <input type="text" formControlName="sku" class="form-control" [readonly]="!editingId">
          <small *ngIf="!editingId" style="color: #6c757d; display: block; margin-top: 4px;">Gerado automaticamente a partir do nome</small>
        </div>

        <div class="form-group">
          <label>Código de Barras</label>
          <input type="text" formControlName="codigoBarras" class="form-control">
        </div>

        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 15px;">
          <div class="form-group">
            <label>Preço *</label>
            <input type="number" formControlName="preco" step="0.01" min="0" class="form-control">
          </div>

          <div class="form-group">
            <label>Preço Promocional</label>
            <input type="number" formControlName="precoPromocional" step="0.01" min="0" class="form-control">
            <small *ngIf="percentualDesconto" style="color: #28a745;">
              Desconto: {{ percentualDesconto }}%
            </small>
          </div>
        </div>

        <!-- Seção de Categorização -->
        <div class="categorias-section">
          <h3 style="margin-bottom: 15px; color: #333; font-size: 16px; border-bottom: 2px solid #007bff; padding-bottom: 8px;">
            📁 Categorização do Produto
          </h3>
          
          <!-- Breadcrumb da hierarquia atual -->
          <div *ngIf="produtoForm.get('categoriaId')?.value" class="categoria-breadcrumb">
            <span class="breadcrumb-item">{{ getCategoriaNome(produtoForm.get('categoriaId')?.value) }}</span>
            <span *ngIf="produtoForm.get('subcategoriaNivel1Id')?.value" class="breadcrumb-separator">→</span>
            <span *ngIf="produtoForm.get('subcategoriaNivel1Id')?.value" class="breadcrumb-item">{{ getSubcategoria1Nome(produtoForm.get('subcategoriaNivel1Id')?.value) }}</span>
            <span *ngIf="produtoForm.get('subcategoriaNivel2Id')?.value" class="breadcrumb-separator">→</span>
            <span *ngIf="produtoForm.get('subcategoriaNivel2Id')?.value" class="breadcrumb-item">{{ getSubcategoria2Nome(produtoForm.get('subcategoriaNivel2Id')?.value) }}</span>
            <span *ngIf="produtoForm.get('subcategoriaNivel3Id')?.value" class="breadcrumb-separator">→</span>
            <span *ngIf="produtoForm.get('subcategoriaNivel3Id')?.value" class="breadcrumb-item">{{ getSubcategoria3Nome(produtoForm.get('subcategoriaNivel3Id')?.value) }}</span>
          </div>

          <div class="form-group">
            <label>📂 Categoria Pai *</label>
            <select formControlName="categoriaId" class="form-control" (change)="onCategoriaChange($event)">
              <option value="">Selecione a categoria principal</option>
              <option *ngFor="let cat of categoriasAtivas" [value]="cat.id">
                {{ cat.nome }}
              </option>
            </select>
            <small class="form-hint">Categoria principal do produto (obrigatória)</small>
          </div>

          <div class="form-group" *ngIf="subcategoriasNivel1.length > 0">
            <label>📁 Subcategoria Nível 1</label>
            <select formControlName="subcategoriaNivel1Id" class="form-control" (change)="onSubcategoriaNivel1Change($event)">
              <option [value]="null">-- Nenhuma subcategoria --</option>
              <option *ngFor="let subcat1 of subcategoriasNivel1" [value]="subcat1.id">
                {{ subcat1.nome }}
              </option>
            </select>
            <small class="form-hint">Primeira subdivisão da categoria (opcional)</small>
          </div>

          <div class="form-group" *ngIf="subcategoriasNivel2.length > 0">
            <label>📄 Subcategoria Nível 2</label>
            <select formControlName="subcategoriaNivel2Id" class="form-control" (change)="onSubcategoriaNivel2Change($event)">
              <option [value]="null">-- Nenhuma subcategoria --</option>
              <option *ngFor="let subcat2 of subcategoriasNivel2" [value]="subcat2.id">
                {{ subcat2.nome }}
              </option>
            </select>
            <small class="form-hint">Segunda subdivisão (opcional)</small>
          </div>

          <div class="form-group" *ngIf="subcategoriasNivel3.length > 0">
            <label>📋 Subcategoria Nível 3</label>
            <select formControlName="subcategoriaNivel3Id" class="form-control">
              <option [value]="null">-- Nenhuma subcategoria --</option>
              <option *ngFor="let subcat3 of subcategoriasNivel3" [value]="subcat3.id">
                {{ subcat3.nome }}
              </option>
            </select>
            <small class="form-hint">Terceira subdivisão - mais específica (opcional)</small>
          </div>
        </div>

        <div class="form-group">
          <label>
            <input type="checkbox" formControlName="status">
            Ativo
          </label>
          <small *ngIf="produtoForm.get('status')?.value" style="color: #dc3545; display: block; margin-top: 5px;">
            Produto só pode ser ativado se tiver imagens, categoria ativa e estoque em lojas ativas
          </small>
        </div>

        <div class="form-group">
          <label>Imagens (máximo 8)</label>
          <input type="file" accept="image/jpeg,image/jpg,image/png,image/webp" 
                 (change)="onFileSelected($event)" 
                 multiple
                 #fileInput>
          <small style="color: #6c757d;">Formatos: JPG, PNG, WebP. Máximo 5MB por imagem. Máximo 8 imagens.</small>
        </div>

        <div *ngIf="imagensTemp.length > 0" style="margin-top: 20px;">
          <h4>Imagens selecionadas ({{ imagensTemp.length }}/8)</h4>
          <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 15px; margin-top: 10px;">
            <div *ngFor="let imagem of imagensTemp; let i = index" style="position: relative;">
              <img [src]="imagem.preview" 
                   style="width: 100%; height: 150px; object-fit: cover; border-radius: 4px; border: 1px solid #ddd;">
              <button type="button" class="btn btn-danger" 
                      style="position: absolute; top: 5px; right: 5px; padding: 5px 10px; font-size: 12px;"
                      (click)="removerImagemTemp(i)">
                X
              </button>
            </div>
          </div>
        </div>

        <div style="display: flex; gap: 10px; margin-top: 20px;">
        <button type="submit" class="btn btn-primary" [disabled]="produtoForm.invalid">
            {{ editingId ? 'Salvar Alterações' : 'Salvar' }}
        </button>
        <button type="button" class="btn btn-secondary" (click)="fecharFormulario()">
            {{ editingId ? 'Cancelar Edição' : 'Cancelar' }}
        </button>
        </div>
      </form>
    </div>

    <div class="card" *ngIf="produtoSelecionado && !filtrarPorUrl">
      <h2>Gerenciar Imagens - {{ produtoSelecionado.nome }}</h2>
      
      <div class="form-group">
        <label>Adicionar Imagem</label>
        <input type="file" accept="image/jpeg,image/jpg,image/png,image/webp" 
               (change)="onFileSelected($event)" #fileInput>
        <small style="color: #6c757d;">Formatos: JPG, PNG, WebP. Máximo 5MB. Máximo 8 imagens.</small>
      </div>

      <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 15px; margin-top: 20px;">
        <div *ngFor="let imagem of imagensProduto" style="position: relative;">
          <img [src]="'http://localhost:3000' + imagem.url" 
               style="width: 100%; height: 150px; object-fit: cover; border-radius: 4px; border: 1px solid #ddd;">
          <button class="btn btn-danger" 
                  style="position: absolute; top: 5px; right: 5px; padding: 5px 10px; font-size: 12px;"
                  (click)="removerImagem(imagem.id)">
            X
          </button>
        </div>
      </div>
    </div>

    <div class="card" *ngIf="produtoSelecionado && !filtrarPorUrl">
      <h2>Gerenciar Estoque - {{ produtoSelecionado.nome }}</h2>
      
      <form [formGroup]="estoqueForm" (ngSubmit)="adicionarEstoque()">
        <div class="form-group">
          <label>Lojas *</label>
          <div class="checkbox-group">
            <label *ngFor="let loja of lojasAtivas" class="checkbox-label">
              <input type="checkbox" 
                     [value]="loja.id"
                     [checked]="isLojaSelecionada(loja.id)"
                     (change)="toggleLoja(loja.id, $event)">
                {{ loja.nome }}
            </label>
          </div>
          </div>

        <div class="form-group">
          <label>Cores *</label>
          <div class="checkbox-group">
            <label *ngFor="let cor of coresDisponiveis" class="checkbox-label">
              <input type="checkbox" 
                     [value]="cor"
                     [checked]="isCorSelecionada(cor)"
                     (change)="toggleCor(cor, $event)">
              {{ cor | titlecase }}
            </label>
          </div>
          </div>

        <div class="form-group">
          <label>Tamanhos *</label>
          <div class="checkbox-group">
            <label *ngFor="let tamanho of tamanhosDisponiveis" class="checkbox-label">
              <input type="checkbox" 
                     [value]="tamanho"
                     [checked]="isTamanhoSelecionado(tamanho)"
                     (change)="toggleTamanho(tamanho, $event)">
              {{ tamanho }}
            </label>
            <label class="checkbox-label">
              <input type="checkbox" 
                     [checked]="mostrarTamanhoCustomizado"
                     (change)="toggleTamanhoCustomizado($event)">
              Customizável
            </label>
          </div>
          <div *ngIf="mostrarTamanhoCustomizado" style="margin-top: 10px;">
            <input type="text" 
                   [(ngModel)]="tamanhoCustomizado"
                   [ngModelOptions]="{standalone: true}"
                   placeholder="Digite o tamanho customizado"
                   class="form-control">
          </div>
          </div>

        <div class="form-group">
            <label>Quantidade *</label>
          <input type="number" formControlName="quantidade" min="0" class="form-control" style="max-width: 200px;">
          </div>

        <div style="display: flex; gap: 10px; margin-top: 20px;">
          <button *ngIf="estoqueEditandoId" type="button" class="btn btn-primary" (click)="salvarEdicaoEstoque()" [disabled]="!temSelecoes()">
            Salvar Edição (ID: {{ estoqueEditandoId }})
          </button>
          <button *ngIf="!estoqueEditandoId" type="button" class="btn btn-success" (click)="adicionarEstoque()" [disabled]="!estoqueForm.valid || !temSelecoes()">
            Adicionar Novo Estoque
          </button>
          <button *ngIf="estoqueEditandoId" type="button" class="btn btn-secondary" (click)="cancelarEdicaoEstoque()">
            Cancelar Edição
          </button>
        </div>
      </form>

      <table class="table" style="margin-top: 20px;">
        <thead>
          <tr>
            <th>ID</th>
            <th>Lojas</th>
            <th>Cores</th>
            <th>Tamanhos</th>
            <th>Quantidade</th>
            <th>Ações</th>
          </tr>
        </thead>
        <tbody>
          <tr *ngFor="let estoque of estoquesProduto" [class.editing-row]="estoqueEditandoId === estoque.id">
            <td>{{ estoque.id }}</td>
            <td>
              <span *ngIf="estoque.lojaIds && isArray(estoque.lojaIds)">
                <span *ngFor="let lojaId of estoque.lojaIds; let last = last">
                  {{ getLojaNome(lojaId) }}<span *ngIf="!last">, </span>
                </span>
              </span>
              <span *ngIf="!estoque.lojaIds || !isArray(estoque.lojaIds)">
                {{ estoque.loja?.nome || 'N/A' }}
              </span>
            </td>
            <td>
              <span *ngIf="estoque.cores && isArray(estoque.cores)">
                {{ estoque.cores.join(', ') }}
              </span>
              <span *ngIf="!estoque.cores || !isArray(estoque.cores)">
                {{ estoque.cor || 'N/A' }}
              </span>
            </td>
            <td>
              <span *ngIf="estoque.tamanhos && isArray(estoque.tamanhos)">
                {{ estoque.tamanhos.join(', ') }}
              </span>
              <span *ngIf="!estoque.tamanhos || !isArray(estoque.tamanhos)">
                {{ estoque.tamanho || 'N/A' }}
              </span>
            </td>
            <td>{{ estoque.quantidade }}</td>
            <td>
              <button class="btn btn-primary" 
                      (click)="editarEstoque(estoque)"
                      style="padding: 5px 10px; font-size: 12px; margin-right: 5px;">
                Editar
              </button>
              <button class="btn btn-danger" 
                      (click)="removerEstoque(estoque.id)"
                      style="padding: 5px 10px; font-size: 12px;">
                Remover
              </button>
            </td>
          </tr>
          <tr *ngIf="estoquesProduto.length === 0">
            <td colspan="6" style="text-align: center; color: #6c757d; padding: 20px;">
              Nenhum estoque registrado
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div class="card">
      <h2>Lista de Produtos</h2>
      <table class="table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Imagem</th>
            <th>Nome</th>
            <th>SKU</th>
            <th>Categoria</th>
            <th>Preço</th>
            <th>Status</th>
            <th>Ações</th>
          </tr>
        </thead>
        <tbody>
          <tr *ngFor="let produto of produtosFiltrados">
            <td>{{ produto.id }}</td>
            <td style="width: 120px;">
              <div *ngIf="produto.imagens && produto.imagens.length > 0" class="produto-imagem-container">
                <div *ngIf="produto.imagens.length === 1" class="produto-imagem-single">
                  <img [src]="'http://localhost:3000' + produto.imagens[0].url" 
                       alt="{{ produto.nome }}"
                       (click)="abrirModalImagem(produto, 0)"
                       class="produto-imagem-clickable"
                       (mouseenter)="onImageHover($event)"
                       (mouseleave)="onImageLeave($event)">
                </div>
                <div *ngIf="produto.imagens.length > 1" class="produto-imagem-carousel">
                  <div class="carousel-wrapper">
                    <img [src]="'http://localhost:3000' + produto.imagens[getCurrentImageIndex(produto.id)].url" 
                         alt="{{ produto.nome }}"
                         class="carousel-image produto-imagem-clickable"
                         (click)="abrirModalImagem(produto, getCurrentImageIndex(produto.id))"
                         (mouseenter)="onImageHover($event)"
                         (mouseleave)="onImageLeave($event)">
                    <div class="carousel-controls">
                      <button type="button" 
                              class="carousel-btn prev" 
                              (click)="prevImage(produto.id, produto.imagens.length); $event.stopPropagation()"
                              title="Imagem anterior">
                        ‹
                      </button>
                      <span class="carousel-indicator">{{ getCurrentImageIndex(produto.id) + 1 }}/{{ produto.imagens.length }}</span>
                      <button type="button" 
                              class="carousel-btn next" 
                              (click)="nextImage(produto.id, produto.imagens.length); $event.stopPropagation()"
                              title="Próxima imagem">
                        ›
                      </button>
                    </div>
                  </div>
                </div>
              </div>
              <div *ngIf="!produto.imagens || produto.imagens.length === 0" 
                   style="width: 80px; height: 80px; background: #f0f0f0; border-radius: 4px; display: flex; align-items: center; justify-content: center; color: #999; font-size: 12px;">
                Sem imagem
              </div>
            </td>
            <td>{{ produto.nome }}</td>
            <td>{{ produto.sku }}</td>
            <td>
              <div>
                <strong>{{ produto.categoria?.nome }}</strong>
                <div *ngIf="produto.subcategoriaNivel1" style="font-size: 12px; color: #666; margin-top: 2px;">
                  → {{ produto.subcategoriaNivel1.nome }}
                </div>
                <div *ngIf="produto.subcategoriaNivel2" style="font-size: 12px; color: #666; margin-top: 2px;">
                  → → {{ produto.subcategoriaNivel2.nome }}
                </div>
                <div *ngIf="produto.subcategoriaNivel3" style="font-size: 12px; color: #666; margin-top: 2px;">
                  → → → {{ produto.subcategoriaNivel3.nome }}
                </div>
              </div>
            </td>
            <td>
              <span *ngIf="produto.precoPromocional" style="text-decoration: line-through; color: #999;">
                R$ {{ produto.preco }}
              </span>
              <span style="font-weight: bold; color: #dc3545;" *ngIf="produto.precoPromocional">
                R$ {{ produto.precoPromocional }}
              </span>
              <span *ngIf="!produto.precoPromocional">
                R$ {{ produto.preco }}
              </span>
            </td>
            <td>
              <span class="badge" [ngClass]="produto.status ? 'badge-success' : 'badge-danger'">
                {{ produto.status ? 'Ativo' : 'Inativo' }}
              </span>
            </td>
            <td>
              <button class="btn btn-primary" (click)="editar(produto)" style="padding: 5px 10px; font-size: 12px;">
                Editar
              </button>
              <button class="btn" 
                      [ngClass]="produto.status ? 'btn-danger' : 'btn-success'"
                      (click)="toggleStatus(produto)" 
                      style="padding: 5px 10px; font-size: 12px;">
                {{ produto.status ? 'Inativar' : 'Ativar' }}
              </button>
              <button class="btn btn-danger" (click)="excluir(produto.id)" style="padding: 5px 10px; font-size: 12px;">
                Excluir
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Modal de Imagens -->
    <div *ngIf="modalAberto" class="modal-overlay" (click)="fecharModal()">
      <div class="modal-content" (click)="$event.stopPropagation()">
        <div class="modal-header">
          <h3>{{ produtoModal?.nome }}</h3>
          <button class="modal-close" (click)="fecharModal()" title="Fechar">&times;</button>
        </div>
        <div class="modal-body">
          <div *ngIf="produtoModal?.imagens && produtoModal.imagens.length > 0" class="modal-image-container">
            <img [src]="'http://localhost:3000' + produtoModal.imagens[imagemAtualIndex].url" 
                 [alt]="produtoModal.nome"
                 class="modal-image">
            
            <!-- Controles do carrossel (se tiver mais de uma imagem) -->
            <div *ngIf="produtoModal.imagens.length > 1" class="modal-carousel-controls">
              <button class="modal-carousel-btn prev" 
                      (click)="imagemAnterior()"
                      title="Imagem anterior">
                ‹
              </button>
              <span class="modal-carousel-indicator">
                {{ imagemAtualIndex + 1 }} / {{ produtoModal.imagens.length }}
              </span>
              <button class="modal-carousel-btn next" 
                      (click)="proximaImagem()"
                      title="Próxima imagem">
                ›
              </button>
            </div>

            <!-- Miniaturas (se tiver mais de uma imagem) -->
            <div *ngIf="produtoModal.imagens.length > 1" class="modal-thumbnails">
              <div *ngFor="let imagem of produtoModal.imagens; let i = index" 
                   class="modal-thumbnail"
                   [class.active]="i === imagemAtualIndex"
                   (click)="irParaImagem(i)">
                <img [src]="'http://localhost:3000' + imagem.url" [alt]="'Miniatura ' + (i + 1)">
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal de Aviso Simples (substitui alert) -->
    <div *ngIf="mostrarModalAviso" class="modal-overlay" (click)="fecharModalAvisoSimples()">
      <div class="modal-aviso-simples" (click)="$event.stopPropagation()">
        <div class="modal-aviso-simples-header">
          <h3>{{ tituloModalAviso || 'Aviso' }}</h3>
          <button class="modal-aviso-simples-close" (click)="fecharModalAvisoSimples()">&times;</button>
        </div>
        <div class="modal-aviso-simples-body">
          <p>{{ mensagemModalAviso }}</p>
        </div>
        <div class="modal-aviso-simples-footer">
          <button type="button" class="btn btn-primary" (click)="fecharModalAvisoSimples()">OK</button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .page-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 24px;
    }

    .page-header h1 {
      margin: 0;
    }

    .card-header-form {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 24px;
      padding-bottom: 16px;
      border-bottom: 2px solid #e2e8f0;
    }

    .card-header-form h2 {
      margin: 0;
    }

    .btn-close-form {
      width: 40px;
      height: 40px;
      background: #f7fafc;
      border: 2px solid #e2e8f0;
      border-radius: 10px;
      color: #718096;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: all 0.3s ease;
    }

    .btn-close-form:hover {
      background: #edf2f7;
      border-color: #cbd5e0;
      color: #2d3748;
      transform: rotate(90deg);
    }

    .produto-imagem-container {
      position: relative;
      width: 80px;
      height: 80px;
    }

    .produto-imagem-single {
      width: 100%;
      height: 100%;
    }

    .produto-imagem-carousel {
      position: relative;
      width: 100%;
      height: 100%;
    }

    .carousel-wrapper {
      position: relative;
      width: 100%;
      height: 100%;
    }

    .carousel-image {
      display: block;
      width: 100%;
      height: 100%;
    }

    .produto-imagem-clickable {
      width: 80px;
      height: 80px;
      object-fit: cover;
      border-radius: 4px;
      border: 1px solid #ddd;
      cursor: pointer;
      transition: opacity 0.2s;
    }

    .produto-imagem-clickable:hover {
      opacity: 0.8;
    }

    .carousel-controls {
      position: absolute;
      bottom: 0;
      left: 0;
      right: 0;
      background: rgba(0, 0, 0, 0.6);
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 2px 4px;
      border-radius: 0 0 4px 4px;
    }

    .carousel-btn {
      background: rgba(255, 255, 255, 0.8);
      border: none;
      border-radius: 2px;
      width: 20px;
      height: 20px;
      cursor: pointer;
      font-size: 16px;
      font-weight: bold;
      color: #333;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 0;
      line-height: 1;
    }

    .carousel-btn:hover {
      background: rgba(255, 255, 255, 1);
    }

    .carousel-indicator {
      color: white;
      font-size: 10px;
      font-weight: bold;
    }

    /* Estilos do Modal */
    .modal-overlay {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: rgba(0, 0, 0, 0.8);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 1000;
      padding: 20px;
    }

    .modal-content {
      background: white;
      border-radius: 8px;
      max-width: 90vw;
      max-height: 90vh;
      display: flex;
      flex-direction: column;
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
    }

    .modal-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 20px;
      border-bottom: 1px solid #ddd;
    }

    .modal-header h3 {
      margin: 0;
      color: #333;
    }

    .modal-close {
      background: none;
      border: none;
      font-size: 32px;
      color: #999;
      cursor: pointer;
      padding: 0;
      width: 40px;
      height: 40px;
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: 4px;
      transition: background 0.2s, color 0.2s;
    }

    .modal-close:hover {
      background: #f0f0f0;
      color: #333;
    }

    .modal-body {
      padding: 20px;
      overflow: auto;
      flex: 1;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .modal-image-container {
      position: relative;
      max-width: 100%;
      max-height: 70vh;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 20px;
    }

    .modal-image {
      max-width: 100%;
      max-height: 60vh;
      object-fit: contain;
      border-radius: 4px;
      box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
    }

    .modal-carousel-controls {
      display: flex;
      align-items: center;
      gap: 20px;
      padding: 10px 20px;
      background: #f8f9fa;
      border-radius: 8px;
    }

    .modal-carousel-btn {
      background: white;
      border: 1px solid #ddd;
      border-radius: 50%;
      width: 40px;
      height: 40px;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      font-size: 24px;
      font-weight: bold;
      color: #333;
      transition: all 0.2s;
    }

    .modal-carousel-btn:hover {
      background: #007bff;
      color: white;
      border-color: #007bff;
    }

    .modal-carousel-indicator {
      font-weight: bold;
      color: #333;
      min-width: 60px;
      text-align: center;
    }

    .modal-thumbnails {
      display: flex;
      gap: 10px;
      flex-wrap: wrap;
      justify-content: center;
      max-width: 100%;
      padding: 10px;
      overflow-x: auto;
    }

    .modal-thumbnail {
      width: 80px;
      height: 80px;
      border: 2px solid transparent;
      border-radius: 4px;
      overflow: hidden;
      cursor: pointer;
      transition: all 0.2s;
      flex-shrink: 0;
    }

    .modal-thumbnail:hover {
      border-color: #007bff;
      transform: scale(1.05);
    }

    .modal-thumbnail.active {
      border-color: #007bff;
      box-shadow: 0 0 0 2px rgba(0, 123, 255, 0.3);
    }

    .modal-thumbnail img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    .checkbox-group {
      display: flex;
      flex-wrap: wrap;
      gap: 15px;
      padding: 10px;
      border: 1px solid #ddd;
      border-radius: 4px;
      background: #f8f9fa;
      max-height: 200px;
      overflow-y: auto;
    }

    .checkbox-label {
      display: flex;
      align-items: center;
      gap: 8px;
      cursor: pointer;
      padding: 5px 10px;
      border-radius: 4px;
      transition: background 0.2s;
    }

    .checkbox-label:hover {
      background: #e9ecef;
    }

    .checkbox-label input[type="checkbox"] {
      cursor: pointer;
      width: 18px;
      height: 18px;
    }

    .categorias-section {
      background: #f8f9fa;
      border: 1px solid #e9ecef;
      border-radius: 8px;
      padding: 20px;
      margin-bottom: 20px;
    }

    .categoria-breadcrumb {
      background: #e3f2fd;
      border: 1px solid #90caf9;
      border-radius: 4px;
      padding: 10px 15px;
      margin-bottom: 15px;
      font-size: 14px;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 5px;
    }

    .breadcrumb-item {
      color: #1976d2;
      font-weight: 500;
    }

    .breadcrumb-separator {
      color: #64b5f6;
      font-weight: bold;
    }

    .form-hint {
      color: #6c757d;
      font-size: 12px;
      margin-top: 4px;
      display: block;
    }

    .editing-row {
      background-color: #fff3cd !important;
      border: 2px solid #ffc107;
    }

    .editing-row td {
      background-color: #fff3cd !important;
    }

    /* Modal de Aviso Simples */
    .modal-aviso-simples {
      background: white;
      border-radius: 16px;
      max-width: 500px;
      width: 90%;
      max-height: 90vh;
      display: flex;
      flex-direction: column;
      box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
      animation: modalFadeIn 0.3s ease;
    }

    @keyframes modalFadeIn {
      from {
        opacity: 0;
        transform: scale(0.9);
      }
      to {
        opacity: 1;
        transform: scale(1);
      }
    }

    .modal-aviso-simples-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 20px 24px;
      border-bottom: 2px solid #e2e8f0;
      background: linear-gradient(135deg, #f7fafc 0%, #edf2f7 100%);
      border-radius: 16px 16px 0 0;
    }

    .modal-aviso-simples-header h3 {
      margin: 0;
      color: #2d3748;
      font-size: 20px;
      font-weight: 700;
    }

    .modal-aviso-simples-close {
      background: none;
      border: none;
      font-size: 32px;
      color: #718096;
      cursor: pointer;
      padding: 0;
      width: 40px;
      height: 40px;
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: 8px;
      transition: all 0.2s ease;
    }

    .modal-aviso-simples-close:hover {
      background: #e2e8f0;
      color: #2d3748;
      transform: rotate(90deg);
    }

    .modal-aviso-simples-body {
      padding: 24px;
      overflow: auto;
      flex: 1;
    }

    .modal-aviso-simples-body p {
      margin: 0;
      color: #4a5568;
      font-size: 16px;
      line-height: 1.6;
    }

    .modal-aviso-simples-footer {
      padding: 20px 24px;
      border-top: 2px solid #e2e8f0;
      display: flex;
      justify-content: flex-end;
      gap: 12px;
      background: #f7fafc;
      border-radius: 0 0 16px 16px;
    }
  `],
})
export class ProdutosComponent implements OnInit, OnDestroy {
  produtos: any[] = [];
  produtosFiltrados: any[] = [];
  filtrarPorUrl: boolean = false;
  mostrarFormulario: boolean = false;
  categoriasAtivas: any[] = [];
  lojasAtivas: any[] = [];
  subcategoriasNivel1: any[] = [];
  subcategoriasNivel2: any[] = [];
  subcategoriasNivel3: any[] = [];
  produtoForm: FormGroup;
  estoqueForm: FormGroup;
  editingId: number | null = null;
  produtoSelecionado: any = null;
  imagensProduto: any[] = [];
  imagensTemp: any[] = []; // Imagens temporárias durante a criação
  estoquesProduto: any[] = [];
  currentImageIndex: { [key: number]: number } = {}; // Índice da imagem atual para cada produto
  modalAberto: boolean = false;
  produtoModal: any = null;
  imagemAtualIndex: number = 0;
  coresDisponiveis: string[] = ['amarelo', 'verde', 'preto', 'branco', 'laranja', 'azul', 'roxo', 'rosa'];
  tamanhosDisponiveis: string[] = ['PP', 'P', 'M', 'G', 'GG'];
  tamanhoCustomizado: string = '';
  mostrarTamanhoCustomizado: boolean = false;
  
  // Modal de aviso simples (substitui alert)
  mostrarModalAviso: boolean = false;
  tituloModalAviso: string = '';
  mensagemModalAviso: string = '';

  constructor(
    private apiService: ApiService,
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
  ) {
    this.produtoForm = this.fb.group({
      nome: ['', Validators.required],
      descricao: ['', Validators.required],
      sku: ['', Validators.required],
      codigoBarras: [''],
      preco: [0, [Validators.required, Validators.min(0)]],
      precoPromocional: [null, Validators.min(0)],
      categoriaId: [null, Validators.required],
      subcategoriaNivel1Id: [null],
      subcategoriaNivel2Id: [null],
      subcategoriaNivel3Id: [null],
      status: [false],
    });

    this.estoqueForm = this.fb.group({
      lojasSelecionadas: this.fb.array([]),
      coresSelecionadas: this.fb.array([]),
      tamanhosSelecionados: this.fb.array([]),
      quantidade: [0, [Validators.required, Validators.min(0)]],
    });

    // Calcular percentual de desconto
    this.produtoForm.get('preco')?.valueChanges.subscribe(() => this.calcularDesconto());
    this.produtoForm.get('precoPromocional')?.valueChanges.subscribe(() => this.calcularDesconto());
  }

  get percentualDesconto(): number | null {
    const preco = this.produtoForm.get('preco')?.value;
    const precoPromo = this.produtoForm.get('precoPromocional')?.value;
    if (preco && precoPromo && preco > precoPromo) {
      return Math.round(((preco - precoPromo) / preco) * 100);
    }
    return null;
  }

  calcularDesconto() {
    // Trigger para atualizar display
  }

  ngOnInit() {
    this.carregarProdutos();
    this.carregarCategorias();
    this.carregarLojas();
    // Adicionar listener para teclado quando modal estiver aberto
    document.addEventListener('keydown', this.handleKeyDown.bind(this));
    
    // Verificar se há parâmetros na URL (vindo da busca do Dashboard)
    this.route.params.subscribe(params => {
      if (params['id']) {
        // URL formato: /produtos/:id
        const produtoId = +params['id'];
        // Buscar produto pelo id
        this.apiService.getProduto(produtoId).subscribe({
          next: (produto) => {
            // Filtrar a lista para mostrar apenas este produto
            this.filtrarPorUrl = true;
            this.produtosFiltrados = [produto];
            // Garantir que os formulários não sejam exibidos
            this.editingId = null;
            this.produtoSelecionado = null;
            this.cancelar();
          },
          error: (error) => {
            console.error('Erro ao buscar produto por id:', error);
          },
        });
      } else {
        // Se não houver parâmetros na URL, mostrar todos os produtos
        this.filtrarPorUrl = false;
        // Atualizar produtosFiltrados quando produtos for carregado
        if (this.produtos.length > 0) {
          this.produtosFiltrados = this.produtos;
        }
      }
    });
  }

  ngOnDestroy() {
    // Remover listener ao destruir componente
    document.removeEventListener('keydown', this.handleKeyDown.bind(this));
    document.body.style.overflow = 'auto';
  }

  handleKeyDown(event: KeyboardEvent) {
    if (!this.modalAberto) return;
    
    if (event.key === 'ArrowLeft') {
      this.imagemAnterior();
      event.preventDefault();
    } else if (event.key === 'ArrowRight') {
      this.proximaImagem();
      event.preventDefault();
    } else if (event.key === 'Escape') {
      this.fecharModal();
      event.preventDefault();
    }
  }

  carregarProdutos() {
    this.apiService.getProdutos().subscribe({
      next: (data) => {
        this.produtos = data;
        // Se não estiver filtrando por URL, mostrar todos os produtos
        if (!this.filtrarPorUrl) {
          this.produtosFiltrados = this.produtos;
        } else if (this.produtosFiltrados.length > 0) {
          // Se estiver filtrando, manter apenas o produto filtrado
          const produtoId = this.produtosFiltrados[0].id;
          this.produtosFiltrados = this.produtos.filter((p: any) => p.id === produtoId);
        }
      },
      error: (error: any) => {
        console.error('Erro ao carregar produtos:', error);
      },
    });
  }

  carregarCategorias() {
    this.apiService.getCategoriasAtivas().subscribe({
      next: (data) => {
        this.categoriasAtivas = data;
      },
      error: (error: any) => {
        console.error('Erro ao carregar categorias:', error);
      },
    });
  }

  onCategoriaChange(event: any) {
    const categoriaId = event.target.value ? +event.target.value : null;
    
    // Limpar subcategorias quando categoria mudar
    this.subcategoriasNivel1 = [];
    this.subcategoriasNivel2 = [];
    this.subcategoriasNivel3 = [];
    this.produtoForm.patchValue({
      subcategoriaNivel1Id: null,
      subcategoriaNivel2Id: null,
      subcategoriaNivel3Id: null,
    });

    if (categoriaId) {
      this.carregarSubcategoriasNivel1(categoriaId);
    }
  }

  onSubcategoriaNivel1Change(event: any) {
    const subcategoriaNivel1Id = event.target.value ? +event.target.value : null;
    
    // Limpar subcategorias nível 2 e 3 quando nível 1 mudar
    this.subcategoriasNivel2 = [];
    this.subcategoriasNivel3 = [];
    this.produtoForm.patchValue({
      subcategoriaNivel2Id: null,
      subcategoriaNivel3Id: null,
    });

    if (subcategoriaNivel1Id) {
      this.carregarSubcategoriasNivel2(subcategoriaNivel1Id);
    }
  }

  onSubcategoriaNivel2Change(event: any) {
    const subcategoriaNivel2Id = event.target.value ? +event.target.value : null;
    
    // Limpar subcategoria nível 3 quando nível 2 mudar
    this.subcategoriasNivel3 = [];
    this.produtoForm.patchValue({
      subcategoriaNivel3Id: null,
    });

    if (subcategoriaNivel2Id) {
      this.carregarSubcategoriasNivel3(subcategoriaNivel2Id);
    }
  }

  carregarSubcategoriasNivel1(categoriaId: number) {
    this.apiService.getSubcategoriasNivel1Ativas(categoriaId).subscribe({
      next: (data) => {
        this.subcategoriasNivel1 = data;
      },
      error: (error: any) => {
        console.error('Erro ao carregar subcategorias nível 1:', error);
        this.subcategoriasNivel1 = [];
      },
    });
  }

  carregarSubcategoriasNivel2(subcategoriaNivel1Id: number) {
    this.apiService.getSubcategoriasNivel2Ativas(subcategoriaNivel1Id).subscribe({
      next: (data) => {
        this.subcategoriasNivel2 = data;
      },
      error: (error: any) => {
        console.error('Erro ao carregar subcategorias nível 2:', error);
        this.subcategoriasNivel2 = [];
      },
    });
  }

  carregarSubcategoriasNivel3(subcategoriaNivel2Id: number) {
    this.apiService.getSubcategoriasNivel3Ativas(subcategoriaNivel2Id).subscribe({
      next: (data) => {
        this.subcategoriasNivel3 = data;
      },
      error: (error: any) => {
        console.error('Erro ao carregar subcategorias nível 3:', error);
        this.subcategoriasNivel3 = [];
      },
    });
  }

  carregarLojas() {
    this.apiService.getLojasAtivas().subscribe({
      next: (data) => {
        this.lojasAtivas = data;
      },
      error: (error: any) => {
        console.error('Erro ao carregar lojas:', error);
      },
    });
  }

  gerarSKUAutomatico() {
    // Só gerar SKU automaticamente quando estiver criando um novo produto (não editando)
    if (this.editingId !== null) {
      return;
    }

    const nome = this.produtoForm.get('nome')?.value?.trim();
    
    if (!nome || nome.length === 0) {
      this.produtoForm.patchValue({ sku: '' }, { emitEvent: false });
      return;
    }

    // Dividir o nome em palavras
    const palavras = nome.split(/\s+/).filter((p: string) => p.length > 0);
    
    // Se não tiver pelo menos 2 palavras, usar apenas a primeira palavra duas vezes
    let primeiraPalavra = palavras[0] || '';
    let segundaPalavra = palavras[1] || primeiraPalavra;

    // Pegar as 3 primeiras letras de cada palavra e converter para maiúsculas
    const primeiraAbrev = primeiraPalavra.substring(0, 3).toUpperCase().padEnd(3, 'X');
    const segundaAbrev = segundaPalavra.substring(0, 3).toUpperCase().padEnd(3, 'X');

    // Criar o prefixo do SKU
    const prefixo = `${primeiraAbrev}-${segundaAbrev}-`;

    // Buscar SKUs existentes com esse padrão
    const skusExistentes = this.produtos
      .filter((p: any) => p.sku && p.sku.startsWith(prefixo))
      .map((p: any) => {
        // Extrair o número do final do SKU
        const match = p.sku.match(/-(\d{3})$/);
        return match ? parseInt(match[1], 10) : 0;
      })
      .filter((num: number) => !isNaN(num));

    // Encontrar o próximo número sequencial
    let proximoNumero = 1;
    if (skusExistentes.length > 0) {
      const maiorNumero = Math.max(...skusExistentes);
      proximoNumero = maiorNumero + 1;
    }

    // Gerar o SKU final
    const skuGerado = `${prefixo}${proximoNumero.toString().padStart(3, '0')}`;

    // Atualizar o campo SKU
    this.produtoForm.patchValue({ sku: skuGerado }, { emitEvent: false });
  }

  salvar() {
    if (this.produtoForm.valid) {
      const data = this.produtoForm.value;
      
      // Converter campos numéricos
      data.categoriaId = +data.categoriaId;
      data.preco = parseFloat(data.preco);
      
      // Converter subcategorias (opcionais)
      if (data.subcategoriaNivel1Id) {
        data.subcategoriaNivel1Id = +data.subcategoriaNivel1Id;
      } else {
        data.subcategoriaNivel1Id = null;
      }
      if (data.subcategoriaNivel2Id) {
        data.subcategoriaNivel2Id = +data.subcategoriaNivel2Id;
      } else {
        data.subcategoriaNivel2Id = null;
      }
      if (data.subcategoriaNivel3Id) {
        data.subcategoriaNivel3Id = +data.subcategoriaNivel3Id;
      } else {
        data.subcategoriaNivel3Id = null;
      }
      
      if (data.precoPromocional && data.precoPromocional !== '') {
        data.precoPromocional = parseFloat(data.precoPromocional);
      } else {
        delete data.precoPromocional;
      }
      
      if (!data.codigoBarras || data.codigoBarras === '') {
        delete data.codigoBarras;
      }

      if (this.editingId) {
        this.apiService.updateProduto(this.editingId, data).subscribe({
          next: (response: any) => {
            this.carregarProdutos();
            this.fecharFormulario();
            
            // Verificar se o produto foi desativado automaticamente
            if (response?.produtoDesativadoAutomaticamente) {
              this.mostrarModalAvisoSimples(
                'Produto Desativado',
                'O produto foi desativado automaticamente pois não possui estoque em lojas ativas. Produtos sem estoque não podem aparecer na Vitrine.'
              );
            }
          },
          error: (error: any) => {
            console.error('Erro ao atualizar produto:', error);
            this.mostrarModalAvisoSimples('Erro', error?.error?.message || 'Erro ao atualizar produto');
          },
        });
      } else {
        // Criar produto primeiro
        this.apiService.createProduto(data).subscribe({
          next: (produtoCriado: any) => {
            // Fazer upload das imagens temporárias
            if (this.imagensTemp.length > 0) {
              let uploadsCompletos = 0;
              this.imagensTemp.forEach((imgTemp: any) => {
                this.apiService.uploadImagem(produtoCriado.id, imgTemp.file).subscribe({
                  next: () => {
                    uploadsCompletos++;
                    if (uploadsCompletos === this.imagensTemp.length) {
                      this.carregarProdutos();
                      this.fecharFormulario();
                    }
                  },
                  error: (error: any) => {
                    console.error('Erro ao fazer upload da imagem:', error);
                    uploadsCompletos++;
                    if (uploadsCompletos === this.imagensTemp.length) {
                      this.carregarProdutos();
                      this.fecharFormulario();
                    }
                  },
                });
              });
            } else {
              this.carregarProdutos();
              this.fecharFormulario();
            }
          },
          error: (error: any) => {
            console.error('Erro ao criar produto:', error);
            this.mostrarModalAvisoSimples('Erro', error?.error?.message || 'Erro ao criar produto');
          },
        });
      }
    }
  }

  editar(produto: any) {
    this.mostrarFormulario = true;
    this.editingId = produto.id;
    this.produtoSelecionado = produto;
    
    // Carregar subcategorias em cascata antes de preencher o formulário
    this.subcategoriasNivel1 = [];
    this.subcategoriasNivel2 = [];
    this.subcategoriasNivel3 = [];
    
    // Preencher dados básicos
    this.produtoForm.patchValue({
      nome: produto.nome,
      descricao: produto.descricao,
      sku: produto.sku,
      codigoBarras: produto.codigoBarras || '',
      preco: produto.preco,
      precoPromocional: produto.precoPromocional || null,
      categoriaId: produto.categoriaId ? produto.categoriaId.toString() : null,
      status: produto.status,
    });
    
    // Carregar subcategorias em cascata
    if (produto.categoriaId) {
      this.apiService.getSubcategoriasNivel1Ativas(produto.categoriaId).subscribe({
        next: (subcats1) => {
          this.subcategoriasNivel1 = subcats1;
          if (produto.subcategoriaNivel1Id) {
            this.produtoForm.patchValue({ subcategoriaNivel1Id: produto.subcategoriaNivel1Id.toString() });
            
            this.apiService.getSubcategoriasNivel2Ativas(produto.subcategoriaNivel1Id).subscribe({
              next: (subcats2) => {
                this.subcategoriasNivel2 = subcats2;
                if (produto.subcategoriaNivel2Id) {
                  this.produtoForm.patchValue({ subcategoriaNivel2Id: produto.subcategoriaNivel2Id.toString() });
                  
                  this.apiService.getSubcategoriasNivel3Ativas(produto.subcategoriaNivel2Id).subscribe({
                    next: (subcats3) => {
                      this.subcategoriasNivel3 = subcats3;
                      if (produto.subcategoriaNivel3Id) {
                        this.produtoForm.patchValue({ subcategoriaNivel3Id: produto.subcategoriaNivel3Id.toString() });
                      }
                    },
                  });
                }
              },
            });
          }
        },
      });
    }
    
    this.carregarDetalhesProduto(produto.id);
  }

  abrirFormulario() {
    this.mostrarFormulario = true;
    this.editingId = null;
    this.cancelar();
  }

  fecharFormulario() {
    this.mostrarFormulario = false;
    this.cancelar();
  }

  cancelar() {
    const estavaEditando = this.editingId !== null;
    this.editingId = null;
    this.produtoSelecionado = null;
    // Limpar o SKU quando cancelar criação (para permitir nova geração)
    if (!estavaEditando) {
      this.produtoForm.patchValue({ sku: '' }, { emitEvent: false });
    }
    this.imagensProduto = [];
    this.imagensTemp = [];
    this.estoquesProduto = [];
    this.subcategoriasNivel1 = [];
    this.subcategoriasNivel2 = [];
    this.subcategoriasNivel3 = [];
    this.produtoForm.reset({ status: false, preco: 0 });
    this.limparSelecoesEstoque();
  }

  carregarDetalhesProduto(id: number) {
    this.apiService.getProduto(id).subscribe({
      next: (data) => {
        this.imagensProduto = data.imagens || [];
        this.estoquesProduto = data.estoques || [];
        this.estoquesExistentes = data.estoques || [];
        this.carregarSelecoesDoEstoque();
      },
      error: (error: any) => {
        console.error('Erro ao carregar detalhes do produto:', error);
      },
    });
  }

  carregarSelecoesDoEstoque() {
    // Limpar seleções anteriores
    this.lojasSelecionadas = [];
    this.coresSelecionadas = [];
    this.tamanhosSelecionados = [];
    this.estoquesOriginais.clear();
    this.mostrarTamanhoCustomizado = false;
    this.tamanhoCustomizado = '';

    // Carregar seleções baseadas no estoque existente (agora é apenas um por produtoId)
    if (this.estoquesExistentes.length > 0) {
      const estoque = this.estoquesExistentes[0]; // Apenas um estoque por produto

      // Carregar lojaIds (agora é um array)
      if (estoque.lojaIds && Array.isArray(estoque.lojaIds)) {
        estoque.lojaIds.forEach((lojaId: any) => {
          const id = typeof lojaId === 'string' ? parseInt(lojaId) : lojaId;
          if (id && !this.lojasSelecionadas.includes(id)) {
            this.lojasSelecionadas.push(id);
          }
        });
      } else if (estoque.lojaId) {
        // Compatibilidade com formato antigo
        if (!this.lojasSelecionadas.includes(estoque.lojaId)) {
          this.lojasSelecionadas.push(estoque.lojaId);
        }
      }

      // Carregar cores (agora é um array)
      if (estoque.cores && Array.isArray(estoque.cores)) {
        estoque.cores.forEach((cor: string) => {
          const corLower = String(cor).toLowerCase().trim();
          if (corLower && this.coresDisponiveis.includes(corLower) && !this.coresSelecionadas.includes(corLower)) {
            this.coresSelecionadas.push(corLower);
          }
        });
      } else if (estoque.cor) {
        // Compatibilidade com formato antigo
        const corLower = String(estoque.cor).toLowerCase().trim();
        if (corLower && this.coresDisponiveis.includes(corLower) && !this.coresSelecionadas.includes(corLower)) {
          this.coresSelecionadas.push(corLower);
        }
      }

      // Carregar tamanhos (agora é um array)
      if (estoque.tamanhos && Array.isArray(estoque.tamanhos)) {
        estoque.tamanhos.forEach((tamanho: string) => {
          const t = String(tamanho).trim();
          const tamanhoUpper = t.toUpperCase();
          if (this.tamanhosDisponiveis.includes(tamanhoUpper)) {
            if (!this.tamanhosSelecionados.includes(tamanhoUpper)) {
              this.tamanhosSelecionados.push(tamanhoUpper);
            }
          } else {
            // É um tamanho customizado
            if (!this.mostrarTamanhoCustomizado) {
              this.mostrarTamanhoCustomizado = true;
              this.tamanhoCustomizado = t;
            }
            if (!this.tamanhosSelecionados.includes(t)) {
              this.tamanhosSelecionados.push(t);
            }
          }
        });
      } else if (estoque.tamanho) {
        // Compatibilidade com formato antigo
        const t = String(estoque.tamanho).trim();
        const tamanhoUpper = t.toUpperCase();
        if (this.tamanhosDisponiveis.includes(tamanhoUpper)) {
          if (!this.tamanhosSelecionados.includes(tamanhoUpper)) {
            this.tamanhosSelecionados.push(tamanhoUpper);
          }
        } else {
          this.mostrarTamanhoCustomizado = true;
          this.tamanhoCustomizado = t;
          if (!this.tamanhosSelecionados.includes(t)) {
            this.tamanhosSelecionados.push(t);
          }
        }
      }

      // Carregar quantidade do estoque
      if (estoque.quantidade !== undefined && estoque.quantidade !== null) {
        this.estoqueForm.patchValue({ quantidade: estoque.quantidade });
      }
    }
  }

  isLojaSelecionada(lojaId: number): boolean {
    return this.lojasSelecionadas.includes(lojaId);
  }

  isCorSelecionada(cor: string): boolean {
    return this.coresSelecionadas.includes(cor.toLowerCase());
  }

  isTamanhoSelecionado(tamanho: string): boolean {
    return this.tamanhosSelecionados.includes(tamanho.toUpperCase()) || 
           this.tamanhosSelecionados.includes(tamanho);
  }

  onFileSelected(event: any) {
    const files = event.target.files;
    if (!files || files.length === 0) return;

    // Se está editando um produto existente
    if (this.produtoSelecionado && this.editingId) {
      const file = files[0];
      if (file) {
        // Verificar limite de imagens
        if (this.imagensProduto.length >= 8) {
          this.mostrarModalAvisoSimples('Atenção', 'Máximo de 8 imagens permitidas');
          event.target.value = '';
          return;
        }

        this.apiService.uploadImagem(this.produtoSelecionado.id, file).subscribe({
          next: () => {
            this.carregarDetalhesProduto(this.produtoSelecionado.id);
            event.target.value = '';
          },
          error: (error: any) => {
            console.error('Erro ao fazer upload da imagem:', error);
            this.mostrarModalAvisoSimples('Erro', error?.error?.message || 'Erro ao fazer upload da imagem');
            event.target.value = '';
          },
        });
      }
    } else {
      // Se está criando um novo produto - adicionar às imagens temporárias
      const filesArray = Array.from(files) as File[];
      const totalImagens = this.imagensTemp.length + filesArray.length;

      if (totalImagens > 8) {
        this.mostrarModalAvisoSimples('Atenção', `Máximo de 8 imagens permitidas. Você já tem ${this.imagensTemp.length} imagem(ns) selecionada(s).`);
        event.target.value = '';
        return;
      }

      filesArray.forEach((file: File) => {
        // Validar tamanho (5MB)
        if (file.size > 5 * 1024 * 1024) {
          this.mostrarModalAvisoSimples('Atenção', `A imagem ${file.name} excede o tamanho máximo de 5MB`);
          return;
        }

        // Validar tipo
        const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
        if (!validTypes.includes(file.type)) {
          this.mostrarModalAvisoSimples('Atenção', `A imagem ${file.name} deve ser JPG, PNG ou WebP`);
          return;
        }

        const reader = new FileReader();
        reader.onload = (e: any) => {
          this.imagensTemp.push({
            file: file,
            preview: e.target.result,
          });
        };
        reader.readAsDataURL(file);
      });

      event.target.value = '';
    }
  }

  removerImagemTemp(index: number) {
    this.imagensTemp.splice(index, 1);
  }

  removerImagem(id: number) {
    if (confirm('Tem certeza que deseja remover esta imagem?')) {
      this.apiService.deleteImagem(id).subscribe({
        next: () => {
          this.carregarDetalhesProduto(this.produtoSelecionado.id);
        },
        error: (error: any) => {
          console.error('Erro ao remover imagem:', error);
          this.mostrarModalAvisoSimples('Erro', error?.error?.message || 'Erro ao remover imagem');
        },
      });
    }
  }

  lojasSelecionadas: number[] = [];
  coresSelecionadas: string[] = [];
  tamanhosSelecionados: string[] = [];
  estoquesExistentes: any[] = []; // Estoque atual do banco
  estoquesOriginais: Set<string> = new Set(); // Chave: "lojaId-cor-tamanho"
  estoqueEditandoId: number | null = null; // ID do estoque sendo editado

  toggleLoja(lojaId: number, event: any) {
    if (event.target.checked) {
      if (!this.lojasSelecionadas.includes(lojaId)) {
        this.lojasSelecionadas.push(lojaId);
      }
    } else {
      this.lojasSelecionadas = this.lojasSelecionadas.filter(id => id !== lojaId);
    }
  }

  toggleCor(cor: string, event: any) {
    if (event.target.checked) {
      if (!this.coresSelecionadas.includes(cor)) {
        this.coresSelecionadas.push(cor);
      }
    } else {
      this.coresSelecionadas = this.coresSelecionadas.filter(c => c !== cor);
    }
  }

  toggleTamanho(tamanho: string, event: any) {
    if (event.target.checked) {
      if (!this.tamanhosSelecionados.includes(tamanho)) {
        this.tamanhosSelecionados.push(tamanho);
      }
    } else {
      this.tamanhosSelecionados = this.tamanhosSelecionados.filter(t => t !== tamanho);
    }
  }

  toggleTamanhoCustomizado(event: any) {
    this.mostrarTamanhoCustomizado = event.target.checked;
    if (!event.target.checked) {
      this.tamanhoCustomizado = '';
      this.tamanhosSelecionados = this.tamanhosSelecionados.filter(t => t !== this.tamanhoCustomizado);
    }
  }

  temSelecoes(): boolean {
    return this.lojasSelecionadas.length > 0 && 
           this.coresSelecionadas.length > 0 && 
           (this.tamanhosSelecionados.length > 0 || (this.mostrarTamanhoCustomizado && this.tamanhoCustomizado.trim() !== ''));
  }

  adicionarEstoque() {
    if (!this.produtoSelecionado || !this.temSelecoes()) {
      this.mostrarModalAvisoSimples('Atenção', 'Selecione pelo menos uma loja, uma cor e um tamanho');
      return;
    }

    const quantidade = +this.estoqueForm.value.quantidade;
    if (quantidade <= 0) {
      this.mostrarModalAvisoSimples('Atenção', 'A quantidade deve ser maior que zero');
      return;
    }

    // Adicionar tamanho customizado se estiver preenchido
    const tamanhosParaAdicionar = [...this.tamanhosSelecionados];
    if (this.mostrarTamanhoCustomizado && this.tamanhoCustomizado.trim() !== '') {
      if (!tamanhosParaAdicionar.includes(this.tamanhoCustomizado.trim())) {
        tamanhosParaAdicionar.push(this.tamanhoCustomizado.trim());
      }
    }

    // Criar estoque com arrays (formato correto do DTO)
    const data = {
      produtoId: this.produtoSelecionado.id,
      lojaIds: this.lojasSelecionadas,  // Array de IDs
      cores: this.coresSelecionadas,     // Array de cores
      tamanhos: tamanhosParaAdicionar,   // Array de tamanhos
      quantidade: quantidade,
    };

    this.apiService.createEstoque(data).subscribe({
      next: () => {
        this.carregarDetalhesProduto(this.produtoSelecionado.id);
        this.limparSelecoesEstoque();
        this.mostrarModalAvisoSimples('Sucesso', 'Estoque adicionado com sucesso!');
      },
      error: (error: any) => {
        console.error('Erro ao adicionar estoque:', error);
        this.mostrarModalAvisoSimples('Erro', error?.error?.message || 'Erro ao adicionar estoque');
      },
    });
  }

  limparSelecoesEstoque() {
    this.lojasSelecionadas = [];
    this.coresSelecionadas = [];
    this.tamanhosSelecionados = [];
    this.tamanhoCustomizado = '';
    this.mostrarTamanhoCustomizado = false;
    this.estoqueForm.patchValue({ quantidade: 0 });
    this.estoquesExistentes = [];
    this.estoquesOriginais.clear();
  }

  salvarAlteracoesEstoque() {
    if (!this.produtoSelecionado) {
      this.mostrarModalAvisoSimples('Atenção', 'Nenhum produto selecionado');
      return;
    }

    if (!this.temSelecoes()) {
      // Se não tem seleções, apenas remover todos os estoques existentes
      this.removerTodosEstoques();
      return;
    }

    const quantidade = +this.estoqueForm.value.quantidade;
    if (quantidade < 0) {
      this.mostrarModalAvisoSimples('Atenção', 'A quantidade não pode ser negativa');
      return;
    }

    // Criar/atualizar estoque com arrays de lojas, cores e tamanhos
    // O método create do backend usa upsert, garantindo apenas UMA linha por produtoId
    this.criarUnicoEstoque(quantidade);
  }

  criarUnicoEstoque(quantidade: number) {
    // Verificar se há seleções
    if (this.lojasSelecionadas.length === 0 || 
        this.coresSelecionadas.length === 0 || 
        (this.tamanhosSelecionados.length === 0 && !this.mostrarTamanhoCustomizado)) {
      this.carregarDetalhesProduto(this.produtoSelecionado.id);
      return;
    }

    // Adicionar tamanho customizado se estiver preenchido
    const todosTamanhos = [...this.tamanhosSelecionados];
    if (this.mostrarTamanhoCustomizado && this.tamanhoCustomizado.trim() !== '') {
      const tamanhoCustom = this.tamanhoCustomizado.trim();
      if (!todosTamanhos.includes(tamanhoCustom)) {
        todosTamanhos.push(tamanhoCustom);
      }
    }

    // Dados do estoque com arrays de todas as seleções
    // O método create do backend usa upsert, garantindo apenas UMA linha por produtoId
    const estoqueData = {
      produtoId: this.produtoSelecionado.id,
      lojaIds: this.lojasSelecionadas, // Array de IDs das lojas selecionadas
      cores: this.coresSelecionadas,    // Array de cores selecionadas
      tamanhos: todosTamanhos,          // Array de tamanhos selecionados
      quantidade: quantidade || 0,
    };

    // Usar create que já faz upsert no backend (atualiza se existe, cria se não existe)
    this.apiService.createEstoque(estoqueData).subscribe({
      next: () => {
        this.carregarDetalhesProduto(this.produtoSelecionado.id);
        this.mostrarModalAvisoSimples('Sucesso', 'Estoque atualizado com sucesso!');
      },
      error: (error: any) => {
        console.error('Erro ao atualizar/criar estoque:', error);
        this.carregarDetalhesProduto(this.produtoSelecionado.id);
        this.mostrarModalAvisoSimples('Erro', 'Erro ao atualizar estoque: ' + (error?.error?.message || 'Erro desconhecido'));
      },
    });
  }


  removerTodosEstoques() {
    // Usar o endpoint que remove todos os estoques do produto de uma vez
    this.apiService.deleteAllEstoquesByProduto(this.produtoSelecionado.id).subscribe({
      next: (response: any) => {
        this.carregarDetalhesProduto(this.produtoSelecionado.id);
        this.mostrarModalAvisoSimples('Sucesso', response.message || 'Todos os estoques foram removidos');
        
        // Verificar se o produto foi desativado automaticamente
        if (response?.produtoDesativadoAutomaticamente) {
          setTimeout(() => {
            this.mostrarModalAvisoSimples(
              'Produto Desativado',
              'O produto foi desativado automaticamente pois não possui mais estoque em lojas ativas. Produtos sem estoque não podem aparecer na Vitrine.'
            );
          }, 500);
        }
      },
      error: (error: any) => {
        console.error('Erro ao remover estoques:', error);
        this.carregarDetalhesProduto(this.produtoSelecionado.id);
        this.mostrarModalAvisoSimples('Erro', error?.error?.message || 'Erro ao remover estoques');
      },
    });
  }


  criarChaveEstoque(lojaId: number, cor: string, tamanho: string): string {
    // Normalizar para comparação consistente
    return `${lojaId}-${String(cor).toLowerCase().trim()}-${String(tamanho).trim()}`;
  }

  isArray(value: any): boolean {
    return Array.isArray(value);
  }

  getLojaNome(lojaId: number | string): string {
    const id = typeof lojaId === 'string' ? parseInt(lojaId) : lojaId;
    const loja = this.lojasAtivas.find(l => l.id === id);
    return loja ? loja.nome : `Loja ${id}`;
  }

  verificarFinalizacao(completas: number, erros: number, total: number) {
    if (completas + erros === total) {
      this.carregarDetalhesProduto(this.produtoSelecionado.id);
      if (erros > 0) {
        this.mostrarModalAvisoSimples('Atenção', `${completas} operação(ões) concluída(s) com sucesso. ${erros} erro(s).`);
      } else {
        this.mostrarModalAvisoSimples('Sucesso', 'Alterações salvas com sucesso!');
      }
    }
  }

  editarEstoque(estoque: any) {
    this.estoqueEditandoId = estoque.id;
    
    // Limpar seleções anteriores
    this.lojasSelecionadas = [];
    this.coresSelecionadas = [];
    this.tamanhosSelecionados = [];
    this.mostrarTamanhoCustomizado = false;
    this.tamanhoCustomizado = '';

    // Carregar lojas do estoque
    if (estoque.lojaIds && Array.isArray(estoque.lojaIds)) {
      this.lojasSelecionadas = estoque.lojaIds.map((id: any) => 
        typeof id === 'string' ? parseInt(id) : id
      );
    }

    // Carregar cores do estoque
    if (estoque.cores && Array.isArray(estoque.cores)) {
      estoque.cores.forEach((cor: string) => {
        const corLower = String(cor).toLowerCase().trim();
        if (corLower && this.coresDisponiveis.includes(corLower)) {
          this.coresSelecionadas.push(corLower);
        }
      });
    }

    // Carregar tamanhos do estoque
    if (estoque.tamanhos && Array.isArray(estoque.tamanhos)) {
      estoque.tamanhos.forEach((tamanho: string) => {
        const t = String(tamanho).trim();
        const tamanhoUpper = t.toUpperCase();
        if (this.tamanhosDisponiveis.includes(tamanhoUpper)) {
          this.tamanhosSelecionados.push(tamanhoUpper);
        } else {
          // É um tamanho customizado
          this.mostrarTamanhoCustomizado = true;
          this.tamanhoCustomizado = t;
          this.tamanhosSelecionados.push(t);
        }
      });
    }

    // Carregar quantidade
    this.estoqueForm.patchValue({ quantidade: estoque.quantidade || 0 });
  }

  cancelarEdicaoEstoque() {
    this.estoqueEditandoId = null;
    this.limparSelecoesEstoque();
  }

  salvarEdicaoEstoque() {
    if (!this.estoqueEditandoId || !this.temSelecoes()) {
      this.mostrarModalAvisoSimples('Atenção', 'Selecione pelo menos uma loja, uma cor e um tamanho');
      return;
    }

    const quantidade = +this.estoqueForm.value.quantidade;
    if (quantidade < 0) {
      this.mostrarModalAvisoSimples('Atenção', 'A quantidade não pode ser negativa');
      return;
    }

    // Adicionar tamanho customizado se estiver preenchido
    const todosTamanhos = [...this.tamanhosSelecionados];
    if (this.mostrarTamanhoCustomizado && this.tamanhoCustomizado.trim() !== '') {
      const tamanhoCustom = this.tamanhoCustomizado.trim();
      if (!todosTamanhos.includes(tamanhoCustom)) {
        todosTamanhos.push(tamanhoCustom);
      }
    }

    const data = {
      lojaIds: this.lojasSelecionadas.map(id => id.toString()),
      cores: this.coresSelecionadas,
      tamanhos: todosTamanhos,
      quantidade: quantidade,
    };

    this.apiService.updateEstoque(this.estoqueEditandoId, data).subscribe({
      next: (response: any) => {
        this.carregarDetalhesProduto(this.produtoSelecionado.id);
        this.estoqueEditandoId = null;
        this.limparSelecoesEstoque();
        this.mostrarModalAvisoSimples('Sucesso', 'Estoque atualizado com sucesso!');
        
        // Verificar se o produto foi desativado automaticamente
        if (response?.produtoDesativadoAutomaticamente) {
          setTimeout(() => {
            this.mostrarModalAvisoSimples(
              'Produto Desativado',
              'O produto foi desativado automaticamente pois não possui mais estoque em lojas ativas. Produtos sem estoque não podem aparecer na Vitrine.'
            );
          }, 500);
        }
      },
      error: (error: any) => {
        console.error('Erro ao atualizar estoque:', error);
        this.mostrarModalAvisoSimples('Erro', error?.error?.message || 'Erro ao atualizar estoque');
      },
    });
  }

  removerEstoque(id: number) {
    if (confirm('Tem certeza que deseja remover este estoque?')) {
      this.apiService.deleteEstoque(id).subscribe({
        next: (response: any) => {
          this.carregarDetalhesProduto(this.produtoSelecionado.id);
          if (this.estoqueEditandoId === id) {
            this.estoqueEditandoId = null;
            this.limparSelecoesEstoque();
          }
          
          // Verificar se o produto foi desativado automaticamente
          if (response?.produtoDesativadoAutomaticamente) {
            setTimeout(() => {
              this.mostrarModalAvisoSimples(
                'Produto Desativado',
                'O produto foi desativado automaticamente pois não possui mais estoque em lojas ativas. Produtos sem estoque não podem aparecer na Vitrine.'
              );
            }, 500);
          }
        },
        error: (error: any) => {
          console.error('Erro ao remover estoque:', error);
          this.mostrarModalAvisoSimples('Erro', error?.error?.message || 'Erro ao remover estoque');
        },
      });
    }
  }

  toggleStatus(produto: any) {
    if (produto.status) {
      this.apiService.inativarProduto(produto.id).subscribe(() => {
        this.carregarProdutos();
      });
    } else {
      this.apiService.ativarProduto(produto.id).subscribe(
        () => {
          this.carregarProdutos();
        },
        (error) => {
          this.mostrarModalAvisoSimples('Erro', error.error?.message || 'Erro ao ativar produto');
        },
      );
    }
  }

  excluir(id: number) {
    if (confirm('Tem certeza que deseja excluir este produto?')) {
      this.apiService.deleteProduto(id).subscribe(
        () => {
          this.carregarProdutos();
          if (this.produtoSelecionado?.id === id) {
            this.cancelar();
          }
        },
        (error) => {
          this.mostrarModalAvisoSimples('Erro', error.error?.message || 'Erro ao excluir produto');
        },
      );
    }
  }

  getCurrentImageIndex(produtoId: number): number {
    return this.currentImageIndex[produtoId] || 0;
  }

  nextImage(produtoId: number, totalImagens: number) {
    const currentIndex = this.getCurrentImageIndex(produtoId);
    const nextIndex = (currentIndex + 1) % totalImagens;
    this.currentImageIndex[produtoId] = nextIndex;
  }

  prevImage(produtoId: number, totalImagens: number) {
    const currentIndex = this.getCurrentImageIndex(produtoId);
    const prevIndex = (currentIndex - 1 + totalImagens) % totalImagens;
    this.currentImageIndex[produtoId] = prevIndex;
  }

  abrirModalImagem(produto: any, indice: number) {
    this.produtoModal = produto;
    this.imagemAtualIndex = indice;
    this.modalAberto = true;
    // Prevenir scroll do body quando modal está aberto
    document.body.style.overflow = 'hidden';
  }

  fecharModal() {
    this.modalAberto = false;
    this.produtoModal = null;
    this.imagemAtualIndex = 0;
    // Restaurar scroll do body
    document.body.style.overflow = 'auto';
  }

  proximaImagem() {
    if (this.produtoModal?.imagens) {
      this.imagemAtualIndex = (this.imagemAtualIndex + 1) % this.produtoModal.imagens.length;
    }
  }

  imagemAnterior() {
    if (this.produtoModal?.imagens) {
      this.imagemAtualIndex = (this.imagemAtualIndex - 1 + this.produtoModal.imagens.length) % this.produtoModal.imagens.length;
    }
  }

  irParaImagem(indice: number) {
    this.imagemAtualIndex = indice;
  }

  onImageHover(event: Event) {
    const target = event.target as HTMLElement;
    if (target) {
      target.style.opacity = '0.8';
    }
  }

  onImageLeave(event: Event) {
    const target = event.target as HTMLElement;
    if (target) {
      target.style.opacity = '1';
    }
  }

  // Métodos auxiliares para obter nomes das categorias/subcategorias
  getCategoriaNome(id: any): string {
    if (!id) return '';
    const categoria = this.categoriasAtivas.find(c => c.id === +id);
    return categoria ? categoria.nome : '';
  }

  getSubcategoria1Nome(id: any): string {
    if (!id) return '';
    const subcat = this.subcategoriasNivel1.find(s => s.id === +id);
    return subcat ? subcat.nome : '';
  }

  getSubcategoria2Nome(id: any): string {
    if (!id) return '';
    const subcat = this.subcategoriasNivel2.find(s => s.id === +id);
    return subcat ? subcat.nome : '';
  }

  getSubcategoria3Nome(id: any): string {
    if (!id) return '';
    const subcat = this.subcategoriasNivel3.find(s => s.id === +id);
    return subcat ? subcat.nome : '';
  }

  criarSlug(texto: string): string {
    if (!texto) return '';
    return texto
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
  }

  // Métodos para modal de aviso simples (substitui alert)
  mostrarModalAvisoSimples(titulo: string, mensagem: string) {
    this.tituloModalAviso = titulo;
    this.mensagemModalAviso = mensagem;
    this.mostrarModalAviso = true;
  }

  fecharModalAvisoSimples() {
    this.mostrarModalAviso = false;
    this.tituloModalAviso = '';
    this.mensagemModalAviso = '';
  }
}

