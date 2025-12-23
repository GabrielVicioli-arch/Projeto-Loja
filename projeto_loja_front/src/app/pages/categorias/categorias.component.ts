import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { forkJoin } from 'rxjs';

@Component({
  selector: 'app-categorias',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  template: `
    <div class="page-header">
      <h1>Categorias</h1>
      <button *ngIf="!filtrarPorUrl && !mostrarFormulario" 
              class="btn btn-primary" 
              (click)="abrirFormulario()">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <line x1="12" y1="5" x2="12" y2="19"/>
          <line x1="5" y1="12" x2="19" y2="12"/>
        </svg>
        Nova Categoria
      </button>
    </div>

    <div class="card" *ngIf="!filtrarPorUrl && mostrarFormulario">
      <div class="card-header-form">
        <h2>{{ editingId ? 'Editar' : 'Nova' }} Categoria</h2>
        <button class="btn-close-form" (click)="fecharFormulario()" title="Fechar">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="18" y1="6" x2="6" y2="18"/>
            <line x1="6" y1="6" x2="18" y2="18"/>
          </svg>
        </button>
      </div>
      <form [formGroup]="categoriaForm" (ngSubmit)="salvar()">
        <!-- Categoria Pai -->
        <h3 style="margin-top: 0;">📂 Categoria Pai</h3>
        <div class="form-group">
          <label>Nome *</label>
          <input type="text" formControlName="nome" class="form-control" (input)="gerarSlugCategoria()">
        </div>

        <div class="form-group">
          <label>Slug *</label>
          <input type="text" formControlName="slug" class="form-control" (input)="slugEditadoManualmente = true">
          <small style="color: #6c757d;">Gerado automaticamente a partir do nome</small>
        </div>

        <div class="form-group">
          <label>Descrição *</label>
          <textarea formControlName="descricao" class="form-control"></textarea>
        </div>

        <div class="form-group">
          <label>
            <input type="checkbox" formControlName="status">
            Ativa
          </label>
        </div>

        <!-- Subcategorias existentes (ao editar) -->
        <div *ngIf="editingId" class="subcategorias-existentes">
          <h3>📁 Subcategorias Existentes</h3>
          
          <!-- Botão para adicionar nova Subcategoria Nível 1 (só aparece se não houver nenhuma subcategoria nível 1) -->
          <div *ngIf="editingId && subcategoriasCategoria.length === 0" style="margin-bottom: 15px;">
            <button type="button" class="btn btn-success btn-sm" (click)="adicionarNovaSubcategoriaNivel1()">
              + Adicionar Nova Subcategoria Nível 1
            </button>
          </div>
          
          <!-- Mensagem quando já tem 3 subcategorias -->
          <div *ngIf="editingId && subcategoriasCategoria.length >= 3" style="margin-bottom: 15px; padding: 10px; background-color: #fff3cd; border: 1px solid #ffc107; border-radius: 4px;">
            <small style="color: #856404;">
              ⚠️ Limite de 3 Subcategorias Nível 1 atingido. Não é possível adicionar mais subcategorias nível 1.
            </small>
          </div>
          
          <div *ngIf="subcategoriasCategoria.length > 0" class="subcategorias-tree">
            <div *ngFor="let subcat1 of subcategoriasCategoria" class="subcat-item nivel1">
              <div class="subcat-header">
                <span class="subcat-icon">📁</span>
                <span class="subcat-nome">{{ subcat1.nome }}</span>
                <span class="badge" [ngClass]="subcat1.status ? 'badge-success' : 'badge-danger'">
                  {{ subcat1.status ? 'Ativa' : 'Inativa' }}
                </span>
                <div class="subcat-actions">
                  <button type="button" class="btn btn-sm btn-primary" (click)="editarSubcategoria(1, subcat1)">Editar</button>
                  <button type="button" class="btn btn-sm" 
                          [ngClass]="subcat1.status ? 'btn-warning' : 'btn-success'"
                          (click)="toggleStatusSubcategoria(1, subcat1, null)">
                    {{ subcat1.status ? 'Inativar' : 'Ativar' }}
                  </button>
                  <button type="button" class="btn btn-sm btn-danger" (click)="excluirSubcategoria(1, subcat1.id)">Excluir</button>
                </div>
              </div>
              
              <!-- Botão para adicionar Subcategoria Nível 2 (só aparece se não houver subcategorias nível 2) -->
              <div *ngIf="!subcat1.subcategoriasNivel2 || subcat1.subcategoriasNivel2.length === 0" style="padding-left: 20px; margin-top: 10px; margin-bottom: 10px;">
                <button type="button" class="btn btn-sm btn-success" (click)="adicionarSubcategoriaNivel2(subcat1)">
                  + Adicionar Subcategoria Nível 2
                </button>
              </div>
              
              <!-- Subcategorias Nível 2 -->
              <div *ngIf="subcat1.subcategoriasNivel2 && subcat1.subcategoriasNivel2.length > 0" class="subcat-children">
                <div *ngFor="let subcat2 of subcat1.subcategoriasNivel2" class="subcat-item nivel2">
                  <div class="subcat-header">
                    <span class="subcat-icon">📄</span>
                    <span class="subcat-nome">{{ subcat2.nome }}</span>
                    <span class="badge" [ngClass]="subcat2.status ? 'badge-success' : 'badge-danger'">
                      {{ subcat2.status ? 'Ativa' : 'Inativa' }}
                    </span>
                    <div class="subcat-actions">
                      <button type="button" class="btn btn-sm btn-primary" (click)="editarSubcategoria(2, subcat2)">Editar</button>
                      <button type="button" class="btn btn-sm" 
                              [ngClass]="subcat2.status ? 'btn-warning' : 'btn-success'"
                              (click)="toggleStatusSubcategoria(2, subcat2, subcat1)">
                        {{ subcat2.status ? 'Inativar' : 'Ativar' }}
                      </button>
                      <button type="button" class="btn btn-sm btn-danger" (click)="excluirSubcategoria(2, subcat2.id)">Excluir</button>
                    </div>
                  </div>
                  
                  <!-- Botão para adicionar Subcategoria Nível 3 (só aparece se não houver subcategorias nível 3) -->
                  <div *ngIf="!subcat2.subcategoriasNivel3 || subcat2.subcategoriasNivel3.length === 0" style="padding-left: 20px; margin-top: 10px; margin-bottom: 10px;">
                    <button type="button" class="btn btn-sm btn-success" (click)="adicionarSubcategoriaNivel3(subcat2)">
                      + Adicionar Subcategoria Nível 3
                    </button>
                  </div>
                  
                  <!-- Subcategorias Nível 3 -->
                  <div *ngIf="subcat2.subcategoriasNivel3 && subcat2.subcategoriasNivel3.length > 0" class="subcat-children">
                    <div *ngFor="let subcat3 of subcat2.subcategoriasNivel3" class="subcat-item nivel3">
                      <div class="subcat-header">
                        <span class="subcat-icon">📋</span>
                        <span class="subcat-nome">{{ subcat3.nome }}</span>
                        <span class="badge" [ngClass]="subcat3.status ? 'badge-success' : 'badge-danger'">
                          {{ subcat3.status ? 'Ativa' : 'Inativa' }}
                        </span>
                        <div class="subcat-actions">
                          <button type="button" class="btn btn-sm btn-primary" (click)="editarSubcategoria(3, subcat3)">Editar</button>
                          <button type="button" class="btn btn-sm" 
                                  [ngClass]="subcat3.status ? 'btn-warning' : 'btn-success'"
                                  (click)="toggleStatusSubcategoria(3, subcat3, subcat2)">
                            {{ subcat3.status ? 'Inativar' : 'Ativar' }}
                          </button>
                          <button type="button" class="btn btn-sm btn-danger" (click)="excluirSubcategoria(3, subcat3.id)">Excluir</button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          
        </div>

        <!-- Formulário de Subcategoria (ao criar ou adicionar) -->
        <div *ngIf="!editingId || mostrarFormSubcategoria" style="margin-top: 30px; padding-top: 20px; border-top: 2px solid #e9ecef;">
          <h3 *ngIf="!editingId">📁 Subcategoria Nível 1 (Opcional)</h3>
          <h3 *ngIf="editingId && subcategoriaEditando">
            {{ subcategoriaEditando.nivel === 1 ? '📁 Editar' : subcategoriaEditando.nivel === 2 ? '📄 Editar' : '📋 Editar' }} 
            Subcategoria Nível {{ subcategoriaEditando.nivel }}
          </h3>
          <h3 *ngIf="editingId && !subcategoriaEditando && nivelAdicionando">
            {{ nivelAdicionando === 1 ? '📁' : nivelAdicionando === 2 ? '📄' : '📋' }} 
            Nova Subcategoria Nível {{ nivelAdicionando }}
          </h3>
          
          <div *ngIf="!editingId" class="form-group">
            <label>
              <input type="checkbox" (change)="toggleSubcategoriaNivel1($event)">
              Criar Subcategoria Nível 1
            </label>
          </div>

          <!-- Formulário para Subcategoria Nível 1 -->
          <div *ngIf="(mostrarSubcategoriaNivel1 || (mostrarFormSubcategoria && (subcategoriaEditando?.nivel === 1 || nivelAdicionando === 1)))" style="padding-left: 20px; border-left: 3px solid #007bff;">
            <div class="form-group">
              <label>Nome *</label>
              <input type="text" formControlName="subcat1Nome" class="form-control" (input)="gerarSlugSubcategoria(1); verificarSubcategoriasCascata()">
            </div>

            <div class="form-group">
              <label>Slug *</label>
              <input type="text" formControlName="subcat1Slug" class="form-control" (input)="slugEditadoManualmenteSubcat1 = true">
              <small style="color: #6c757d;">Gerado automaticamente a partir do nome</small>
            </div>

            <div class="form-group">
              <label>Descrição *</label>
              <textarea formControlName="subcat1Descricao" class="form-control"></textarea>
            </div>

            <div class="form-group">
              <label>
                <input type="checkbox" formControlName="subcat1Status">
                Ativa
              </label>
            </div>

            <!-- Botões de ação para subcategoria -->
            <div *ngIf="editingId && mostrarFormSubcategoria && (subcategoriaEditando?.nivel === 1 || nivelAdicionando === 1)" style="margin-top: 15px;">
              <button type="button" class="btn btn-primary" (click)="salvarSubcategoria()">
                {{ subcategoriaEditando ? 'Salvar Alterações' : 'Adicionar Subcategoria' }}
              </button>
              <button type="button" class="btn btn-secondary" (click)="cancelarSubcategoria()">
                Cancelar
              </button>
            </div>
          </div>

          <!-- Formulário para Subcategoria Nível 2 -->
          <div *ngIf="mostrarFormSubcategoria && (subcategoriaEditando?.nivel === 2 || nivelAdicionando === 2)" style="padding-left: 20px; border-left: 3px solid #28a745;">
            <div class="form-group">
              <label>Nome *</label>
              <input type="text" formControlName="subcat2Nome" class="form-control" (input)="gerarSlugSubcategoria(2)">
            </div>

            <div class="form-group">
              <label>Slug *</label>
              <input type="text" formControlName="subcat2Slug" class="form-control" (input)="slugEditadoManualmenteSubcat2 = true">
              <small style="color: #6c757d;">Gerado automaticamente a partir do nome</small>
            </div>

            <div class="form-group">
              <label>Descrição *</label>
              <textarea formControlName="subcat2Descricao" class="form-control"></textarea>
            </div>

            <div class="form-group">
              <label>
                <input type="checkbox" formControlName="subcat2Status">
                Ativa
              </label>
            </div>

            <!-- Botões de ação para subcategoria -->
            <div *ngIf="editingId && mostrarFormSubcategoria" style="margin-top: 15px;">
              <button type="button" class="btn btn-primary" (click)="salvarSubcategoria()">
                {{ subcategoriaEditando ? 'Salvar Alterações' : 'Adicionar Subcategoria' }}
              </button>
              <button type="button" class="btn btn-secondary" (click)="cancelarSubcategoria()">
                Cancelar
              </button>
            </div>
          </div>

          <!-- Formulário para Subcategoria Nível 3 -->
          <div *ngIf="mostrarFormSubcategoria && (subcategoriaEditando?.nivel === 3 || nivelAdicionando === 3)" style="padding-left: 20px; border-left: 3px solid #ffc107;">
            <div class="form-group">
              <label>Nome *</label>
              <input type="text" formControlName="subcat3Nome" class="form-control" (input)="gerarSlugSubcategoria(3)">
            </div>

            <div class="form-group">
              <label>Slug *</label>
              <input type="text" formControlName="subcat3Slug" class="form-control" (input)="slugEditadoManualmenteSubcat3 = true">
              <small style="color: #6c757d;">Gerado automaticamente a partir do nome</small>
            </div>

            <div class="form-group">
              <label>Descrição *</label>
              <textarea formControlName="subcat3Descricao" class="form-control"></textarea>
            </div>

            <div class="form-group">
              <label>
                <input type="checkbox" formControlName="subcat3Status">
                Ativa
              </label>
            </div>

            <!-- Botões de ação para subcategoria -->
            <div *ngIf="editingId && mostrarFormSubcategoria" style="margin-top: 15px;">
              <button type="button" class="btn btn-primary" (click)="salvarSubcategoria()">
                {{ subcategoriaEditando ? 'Salvar Alterações' : 'Adicionar Subcategoria' }}
              </button>
              <button type="button" class="btn btn-secondary" (click)="cancelarSubcategoria()">
                Cancelar
              </button>
            </div>
          </div>

          <!-- Subcategoria Nível 2 (apenas na criação) - Só aparece se Nível 1 estiver preenchida -->
          <div *ngIf="!editingId && mostrarSubcategoriaNivel1 && categoriaForm.get('subcat1Nome')?.value" style="margin-top: 20px; padding-top: 15px; border-top: 1px solid #dee2e6;">
            <h4>📄 Subcategoria Nível 2 (Opcional)</h4>
            <div class="form-group">
              <label>
                <input type="checkbox" (change)="toggleSubcategoriaNivel2($event)">
                Criar Subcategoria Nível 2
              </label>
            </div>

            <div *ngIf="mostrarSubcategoriaNivel2" style="padding-left: 20px; border-left: 3px solid #28a745;">
              <div class="form-group">
                <label>Nome</label>
                <input type="text" formControlName="subcat2Nome" class="form-control" (input)="gerarSlugSubcategoria(2); verificarSubcategoriasCascata()">
              </div>

              <div class="form-group">
                <label>Slug *</label>
                <input type="text" formControlName="subcat2Slug" class="form-control" (input)="slugEditadoManualmenteSubcat2 = true">
                <small style="color: #6c757d;">Gerado automaticamente a partir do nome</small>
              </div>

              <div class="form-group">
                <label>Descrição</label>
                <textarea formControlName="subcat2Descricao" class="form-control"></textarea>
              </div>

              <div class="form-group">
                <label>
                  <input type="checkbox" formControlName="subcat2Status">
                  Ativa
                </label>
              </div>

              <!-- Subcategoria Nível 3 - Só aparece se Nível 2 estiver preenchida -->
              <div *ngIf="mostrarSubcategoriaNivel2 && categoriaForm.get('subcat2Nome')?.value" style="margin-top: 20px; padding-top: 15px; border-top: 1px solid #dee2e6;">
                <h4>📋 Subcategoria Nível 3 (Opcional)</h4>
                <div class="form-group">
                  <label>
                    <input type="checkbox" (change)="toggleSubcategoriaNivel3($event)">
                    Criar Subcategoria Nível 3
                  </label>
                </div>

                <div *ngIf="mostrarSubcategoriaNivel3" style="padding-left: 20px; border-left: 3px solid #ffc107;">
                  <div class="form-group">
                    <label>Nome</label>
                    <input type="text" formControlName="subcat3Nome" class="form-control" (input)="gerarSlugSubcategoria(3)">
                  </div>

                  <div class="form-group">
                    <label>Slug *</label>
                    <input type="text" formControlName="subcat3Slug" class="form-control" (input)="slugEditadoManualmenteSubcat3 = true">
                    <small style="color: #6c757d;">Gerado automaticamente a partir do nome</small>
                  </div>

                  <div class="form-group">
                    <label>Descrição</label>
                    <textarea formControlName="subcat3Descricao" class="form-control"></textarea>
                  </div>

                  <div class="form-group">
                    <label>
                      <input type="checkbox" formControlName="subcat3Status">
                      Ativa
                    </label>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div style="margin-top: 20px;" *ngIf="!mostrarFormSubcategoria || !editingId">
          <button type="submit" class="btn btn-primary" [disabled]="categoriaForm.invalid">
            {{ editingId ? 'Salvar Categoria' : 'Salvar' }}
        </button>
          <button type="button" class="btn btn-secondary" (click)="fecharFormulario()">
          {{ editingId ? 'Cancelar Edição' : 'Cancelar' }}
        </button>
        </div>
      </form>
    </div>

    <div class="card">
      <h2>Lista de Categorias</h2>
      <table class="table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Nome</th>
            <th>Subcategorias</th>
            <th>Status</th>
            <th>Ações</th>
          </tr>
        </thead>
        <tbody>
          <ng-container *ngFor="let categoria of categoriasFiltradas">
            <tr (click)="toggleExpandir(categoria.id)" class="categoria-row">
            <td>{{ categoria.id }}</td>
              <td>
                <strong>{{ categoria.nome }}</strong>
              </td>
              <td>
                <span class="badge badge-info" style="cursor: pointer;" title="Clique para expandir">
                  {{ getTotalSubcategorias(categoria) }} subcategoria(s)
                </span>
                <span *ngIf="categoriaExpandida === categoria.id" style="margin-left: 5px;">▼</span>
                <span *ngIf="categoriaExpandida !== categoria.id" style="margin-left: 5px;">▶</span>
            </td>
            <td>
              <span class="badge" [ngClass]="categoria.status ? 'badge-success' : 'badge-danger'">
                {{ categoria.status ? 'Ativa' : 'Inativa' }}
              </span>
            </td>
            <td>
                <button class="btn btn-primary" (click)="editar(categoria); $event.stopPropagation()" style="padding: 5px 10px; font-size: 12px;">
                Editar
              </button>
              <button class="btn" 
                      [ngClass]="categoria.status ? 'btn-danger' : 'btn-success'"
                        (click)="toggleStatus(categoria); $event.stopPropagation()" 
                      style="padding: 5px 10px; font-size: 12px;">
                {{ categoria.status ? 'Inativar' : 'Ativar' }}
              </button>
                <button class="btn btn-danger" (click)="excluir(categoria.id); $event.stopPropagation()" style="padding: 5px 10px; font-size: 12px;">
                Excluir
              </button>
            </td>
          </tr>
            <!-- Linha expandida com subcategorias -->
            <tr *ngIf="categoriaExpandida === categoria.id" class="subcategorias-row">
              <td colspan="6">
                <div class="subcategorias-lista">
                  <div *ngIf="!categoria.subcategoriasNivel1 || categoria.subcategoriasNivel1.length === 0" class="sem-subcategorias">
                    Nenhuma subcategoria cadastrada
                  </div>
                  <div *ngFor="let subcat1 of categoria.subcategoriasNivel1" class="subcat-lista-item nivel1">
                    <div class="subcat-lista-header">
                      <span class="subcat-icon">📁</span>
                      <strong>{{ subcat1.nome }}</strong>
                      <span class="badge badge-sm" [ngClass]="subcat1.status ? 'badge-success' : 'badge-danger'">
                        {{ subcat1.status ? 'Ativa' : 'Inativa' }}
                      </span>
                    </div>
                    
                    <div *ngIf="subcat1.subcategoriasNivel2 && subcat1.subcategoriasNivel2.length > 0" class="subcat-lista-children">
                      <div *ngFor="let subcat2 of subcat1.subcategoriasNivel2" class="subcat-lista-item nivel2">
                        <div class="subcat-lista-header">
                          <span class="subcat-icon">📄</span>
                          {{ subcat2.nome }}
                          <span class="badge badge-sm" [ngClass]="subcat2.status ? 'badge-success' : 'badge-danger'">
                            {{ subcat2.status ? 'Ativa' : 'Inativa' }}
                          </span>
                        </div>
                        
                        <div *ngIf="subcat2.subcategoriasNivel3 && subcat2.subcategoriasNivel3.length > 0" class="subcat-lista-children">
                          <div *ngFor="let subcat3 of subcat2.subcategoriasNivel3" class="subcat-lista-item nivel3">
                            <div class="subcat-lista-header">
                              <span class="subcat-icon">📋</span>
                              {{ subcat3.nome }}
                              <span class="badge badge-sm" [ngClass]="subcat3.status ? 'badge-success' : 'badge-danger'">
                                {{ subcat3.status ? 'Ativa' : 'Inativa' }}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </td>
            </tr>
          </ng-container>
        </tbody>
      </table>
    </div>

    <!-- Modal de Transferência de Produtos -->
    <div *ngIf="modalTransferenciaProdutos" class="modal-overlay" (click)="fecharModalTransferencia()">
      <div class="modal-transferencia" (click)="$event.stopPropagation()">
        <div class="modal-transferencia-header">
          <span class="modal-transferencia-icon">⚠️</span>
          <h3>Produtos Vinculados</h3>
        </div>
        <div class="modal-transferencia-body">
          <p>Existem <strong>{{ produtosParaTransferir.length }}</strong> produto(s) vinculado(s) a <strong>{{ entidadeParaInativar?.nome }}</strong>.</p>
          <p class="modal-transferencia-info">Você pode transferir os produtos para outra {{ tipoEntidade }} ativa (opcional). Se não transferir, os produtos permanecerão vinculados à {{ tipoEntidade }} inativa e aparecerão no alerta do dashboard:</p>
          
          <div class="produtos-lista">
            <div *ngFor="let produto of produtosParaTransferir; let i = index" class="produto-item">
              <div class="produto-info">
                <strong>{{ produto.nome }}</strong>
                <span class="produto-sku">SKU: {{ produto.sku }}</span>
              </div>
              <div class="produto-select">
                <label>Transferir para:</label>
                <select [(ngModel)]="produto.novaCategoriaId" 
                        [ngModelOptions]="{standalone: true}"
                        class="form-control"
                        (change)="onCategoriaTransferenciaChange(produto, i)">
                  <option [value]="null">Selecione uma categoria</option>
                  <option *ngFor="let cat of categoriasAtivasParaTransferencia" [value]="cat.id">
                    {{ cat.nome }}
                  </option>
                </select>
                
                <!-- Subcategorias Nível 1 -->
                <select *ngIf="produto.novaCategoriaId && subcategoriasNivel1Transferencia[i] && subcategoriasNivel1Transferencia[i].length > 0"
                        [(ngModel)]="produto.novaSubcategoriaNivel1Id"
                        [ngModelOptions]="{standalone: true}"
                        class="form-control"
                        (change)="onSubcategoria1TransferenciaChange(produto, i)">
                  <option [value]="null">Nenhuma subcategoria</option>
                  <option *ngFor="let sub1 of subcategoriasNivel1Transferencia[i]" [value]="sub1.id">
                    {{ sub1.nome }}
                  </option>
                </select>
                
                <!-- Subcategorias Nível 2 -->
                <select *ngIf="produto.novaSubcategoriaNivel1Id && subcategoriasNivel2Transferencia[i] && subcategoriasNivel2Transferencia[i].length > 0"
                        [(ngModel)]="produto.novaSubcategoriaNivel2Id"
                        [ngModelOptions]="{standalone: true}"
                        class="form-control"
                        (change)="onSubcategoria2TransferenciaChange(produto, i)">
                  <option [value]="null">Nenhuma subcategoria</option>
                  <option *ngFor="let sub2 of subcategoriasNivel2Transferencia[i]" [value]="sub2.id">
                    {{ sub2.nome }}
                  </option>
                </select>
                
                <!-- Subcategorias Nível 3 -->
                <select *ngIf="produto.novaSubcategoriaNivel2Id && subcategoriasNivel3Transferencia[i] && subcategoriasNivel3Transferencia[i].length > 0"
                        [(ngModel)]="produto.novaSubcategoriaNivel3Id"
                        [ngModelOptions]="{standalone: true}"
                        class="form-control">
                  <option [value]="null">Nenhuma subcategoria</option>
                  <option *ngFor="let sub3 of subcategoriasNivel3Transferencia[i]" [value]="sub3.id">
                    {{ sub3.nome }}
                  </option>
                </select>
              </div>
            </div>
          </div>
        </div>
        <div class="modal-transferencia-footer">
          <button type="button" class="btn btn-secondary" (click)="fecharModalTransferencia()">
            Cancelar
          </button>
          <button type="button" class="btn btn-primary" 
                  (click)="confirmarTransferenciaEInativar()">
            {{ todosProdutosTemCategoriaSelecionada() ? 'Transferir e Inativar' : 'Inativar sem Transferir' }}
          </button>
        </div>
      </div>
    </div>

    <!-- Modal de Exclusão de Categoria Pai -->
    <div *ngIf="modalExclusaoCategoria" class="modal-overlay" (click)="fecharModalExclusaoCategoria()">
      <div class="modal-transferencia" (click)="$event.stopPropagation()">
        <div class="modal-transferencia-header">
          <span class="modal-transferencia-icon">🗑️</span>
          <h3>Confirmar Exclusão de Categoria</h3>
        </div>
        <div class="modal-transferencia-body">
          <p><strong>Você está prestes a excluir a categoria:</strong></p>
          <div style="padding: 10px; background-color: #f8f9fa; border-radius: 4px; margin-bottom: 15px;">
            <strong>{{ categoriaParaExcluir?.nome }}</strong>
          </div>
          
          <!-- Aviso sobre subcategorias que serão excluídas -->
          <div *ngIf="subcategoriasParaExcluir.length > 0" style="padding: 15px; background-color: #fff3cd; border: 1px solid #ffc107; border-radius: 4px; margin-bottom: 15px;">
            <p style="margin: 0; color: #856404;">
              <strong>⚠️ Atenção:</strong> Esta categoria possui <strong>{{ subcategoriasParaExcluir.length }}</strong> subcategoria(s) que também serão excluídas em cascata:
            </p>
            <ul style="margin: 10px 0 0 20px; color: #856404; max-height: 200px; overflow-y: auto;">
              <li *ngFor="let subcat of subcategoriasParaExcluir">{{ subcat.nome }}</li>
            </ul>
          </div>
          
          <!-- Transferência de produtos -->
          <div *ngIf="produtosParaTransferirExclusaoCategoria.length > 0">
            <p class="modal-transferencia-info">
              Existem <strong>{{ produtosParaTransferirExclusaoCategoria.length }}</strong> produto(s) vinculado(s) a esta categoria.
              Selecione uma categoria ativa para transferir os produtos antes de excluir:
            </p>
            
            <div class="produtos-lista">
              <div *ngFor="let produto of produtosParaTransferirExclusaoCategoria; let i = index" class="produto-item">
                <div class="produto-info">
                  <strong>{{ produto.nome }}</strong>
                  <span class="produto-sku">SKU: {{ produto.sku }}</span>
                </div>
                <div class="produto-select">
                  <label>Transferir para:</label>
                  <select [(ngModel)]="produto.novaCategoriaId" 
                          [ngModelOptions]="{standalone: true}"
                          class="form-control"
                          (change)="onCategoriaTransferenciaChange(produto, i)">
                    <option [value]="null">Selecione uma categoria</option>
                    <option *ngFor="let cat of categoriasAtivasParaTransferencia" [value]="cat.id">
                      {{ cat.nome }}
                    </option>
                  </select>
                  
                  <!-- Subcategorias Nível 1 -->
                  <select *ngIf="produto.novaCategoriaId && subcategoriasNivel1Transferencia[i] && subcategoriasNivel1Transferencia[i].length > 0"
                          [(ngModel)]="produto.novaSubcategoriaNivel1Id"
                          [ngModelOptions]="{standalone: true}"
                          class="form-control"
                          (change)="onSubcategoria1TransferenciaChange(produto, i)">
                    <option [value]="null">Nenhuma subcategoria</option>
                    <option *ngFor="let sub1 of subcategoriasNivel1Transferencia[i]" [value]="sub1.id">
                      {{ sub1.nome }}
                    </option>
                  </select>
                  
                  <!-- Subcategorias Nível 2 -->
                  <select *ngIf="produto.novaSubcategoriaNivel1Id && subcategoriasNivel2Transferencia[i] && subcategoriasNivel2Transferencia[i].length > 0"
                          [(ngModel)]="produto.novaSubcategoriaNivel2Id"
                          [ngModelOptions]="{standalone: true}"
                          class="form-control"
                          (change)="onSubcategoria2TransferenciaChange(produto, i)">
                    <option [value]="null">Nenhuma subcategoria</option>
                    <option *ngFor="let sub2 of subcategoriasNivel2Transferencia[i]" [value]="sub2.id">
                      {{ sub2.nome }}
                    </option>
                  </select>
                  
                  <!-- Subcategorias Nível 3 -->
                  <select *ngIf="produto.novaSubcategoriaNivel2Id && subcategoriasNivel3Transferencia[i] && subcategoriasNivel3Transferencia[i].length > 0"
                          [(ngModel)]="produto.novaSubcategoriaNivel3Id"
                          [ngModelOptions]="{standalone: true}"
                          class="form-control">
                    <option [value]="null">Nenhuma subcategoria</option>
                    <option *ngFor="let sub3 of subcategoriasNivel3Transferencia[i]" [value]="sub3.id">
                      {{ sub3.nome }}
                    </option>
                  </select>
                </div>
              </div>
            </div>
          </div>
          
          <div *ngIf="produtosParaTransferirExclusaoCategoria.length === 0 && subcategoriasParaExcluir.length === 0" style="padding: 15px; background-color: #d1ecf1; border: 1px solid #bee5eb; border-radius: 4px;">
            <p style="margin: 0; color: #0c5460;">
              Esta categoria não possui subcategorias nem produtos vinculados. A exclusão será permanente.
            </p>
          </div>
        </div>
        <div class="modal-transferencia-footer">
          <button type="button" class="btn btn-secondary" (click)="fecharModalExclusaoCategoria()">
            Cancelar
          </button>
          <button type="button" class="btn btn-danger" 
                  (click)="confirmarExclusaoCategoria()"
                  [disabled]="produtosParaTransferirExclusaoCategoria.length > 0 && !todosProdutosTemCategoriaSelecionadaExclusaoCategoria()">
            Confirmar Exclusão
          </button>
        </div>
      </div>
    </div>

    <!-- Modal de Exclusão de Subcategoria -->
    <div *ngIf="modalExclusaoSubcategoria" class="modal-overlay" (click)="fecharModalExclusao()">
      <div class="modal-transferencia" (click)="$event.stopPropagation()">
        <div class="modal-transferencia-header">
          <span class="modal-transferencia-icon">🗑️</span>
          <h3>Confirmar Exclusão</h3>
        </div>
        <div class="modal-transferencia-body">
          <p><strong>Você está prestes a excluir a subcategoria:</strong></p>
          <div style="padding: 10px; background-color: #f8f9fa; border-radius: 4px; margin-bottom: 15px;">
            <strong>{{ subcategoriaParaExcluir?.nome }}</strong>
          </div>
          
          <!-- Aviso sobre subcategorias filhas -->
          <div *ngIf="subcategoriasFilhasParaExcluir.length > 0" style="padding: 15px; background-color: #fff3cd; border: 1px solid #ffc107; border-radius: 4px; margin-bottom: 15px;">
            <p style="margin: 0; color: #856404;">
              <strong>⚠️ Atenção:</strong> Esta subcategoria possui <strong>{{ subcategoriasFilhasParaExcluir.length }}</strong> subcategoria(s) filha(s) que também serão excluídas:
            </p>
            <ul style="margin: 10px 0 0 20px; color: #856404;">
              <li *ngFor="let filha of subcategoriasFilhasParaExcluir">{{ filha.nome }}</li>
            </ul>
          </div>
          
          <!-- Transferência de produtos -->
          <div *ngIf="produtosParaTransferirExclusao.length > 0">
            <p class="modal-transferencia-info">
              Existem <strong>{{ produtosParaTransferirExclusao.length }}</strong> produto(s) vinculado(s) a esta subcategoria.
              Selecione uma categoria ativa para transferir os produtos antes de excluir:
            </p>
            
            <div class="produtos-lista">
              <div *ngFor="let produto of produtosParaTransferirExclusao; let i = index" class="produto-item">
                <div class="produto-info">
                  <strong>{{ produto.nome }}</strong>
                  <span class="produto-sku">SKU: {{ produto.sku }}</span>
                </div>
                <div class="produto-select">
                  <label>Transferir para:</label>
                  <select [(ngModel)]="produto.novaCategoriaId" 
                          [ngModelOptions]="{standalone: true}"
                          class="form-control"
                          (change)="onCategoriaTransferenciaChange(produto, i)">
                    <option [value]="null">Selecione uma categoria</option>
                    <option *ngFor="let cat of categoriasAtivasParaTransferencia" [value]="cat.id">
                      {{ cat.nome }}
                    </option>
                  </select>
                  
                  <!-- Subcategorias Nível 1 -->
                  <select *ngIf="produto.novaCategoriaId && subcategoriasNivel1Transferencia[i] && subcategoriasNivel1Transferencia[i].length > 0"
                          [(ngModel)]="produto.novaSubcategoriaNivel1Id"
                          [ngModelOptions]="{standalone: true}"
                          class="form-control"
                          (change)="onSubcategoria1TransferenciaChange(produto, i)">
                    <option [value]="null">Nenhuma subcategoria</option>
                    <option *ngFor="let sub1 of subcategoriasNivel1Transferencia[i]" [value]="sub1.id">
                      {{ sub1.nome }}
                    </option>
                  </select>
                  
                  <!-- Subcategorias Nível 2 -->
                  <select *ngIf="produto.novaSubcategoriaNivel1Id && subcategoriasNivel2Transferencia[i] && subcategoriasNivel2Transferencia[i].length > 0"
                          [(ngModel)]="produto.novaSubcategoriaNivel2Id"
                          [ngModelOptions]="{standalone: true}"
                          class="form-control"
                          (change)="onSubcategoria2TransferenciaChange(produto, i)">
                    <option [value]="null">Nenhuma subcategoria</option>
                    <option *ngFor="let sub2 of subcategoriasNivel2Transferencia[i]" [value]="sub2.id">
                      {{ sub2.nome }}
                    </option>
                  </select>
                  
                  <!-- Subcategorias Nível 3 -->
                  <select *ngIf="produto.novaSubcategoriaNivel2Id && subcategoriasNivel3Transferencia[i] && subcategoriasNivel3Transferencia[i].length > 0"
                          [(ngModel)]="produto.novaSubcategoriaNivel3Id"
                          [ngModelOptions]="{standalone: true}"
                          class="form-control">
                    <option [value]="null">Nenhuma subcategoria</option>
                    <option *ngFor="let sub3 of subcategoriasNivel3Transferencia[i]" [value]="sub3.id">
                      {{ sub3.nome }}
                    </option>
                  </select>
                </div>
              </div>
            </div>
          </div>
          
          <div *ngIf="produtosParaTransferirExclusao.length === 0 && subcategoriasFilhasParaExcluir.length === 0" style="padding: 15px; background-color: #d1ecf1; border: 1px solid #bee5eb; border-radius: 4px;">
            <p style="margin: 0; color: #0c5460;">
              Esta subcategoria não possui subcategorias filhas nem produtos vinculados. A exclusão será permanente.
            </p>
          </div>
        </div>
        <div class="modal-transferencia-footer">
          <button type="button" class="btn btn-secondary" (click)="fecharModalExclusao()">
            Cancelar
          </button>
          <button type="button" class="btn btn-danger" 
                  (click)="confirmarExclusaoSubcategoria()"
                  [disabled]="produtosParaTransferirExclusao.length > 0 && !todosProdutosTemCategoriaSelecionadaExclusao()">
            Confirmar Exclusão
          </button>
        </div>
      </div>
    </div>

    <!-- Modal de Aviso de Ativação -->
    <div *ngIf="modalAvisoAtivacao" class="modal-overlay" (click)="fecharModalAviso()">
      <div class="modal-aviso" (click)="$event.stopPropagation()">
        <div class="modal-aviso-header">
          <span class="modal-aviso-icon">⚠️</span>
          <h3>Não é possível ativar</h3>
        </div>
        <div class="modal-aviso-body">
          <p>Para ativar a subcategoria <strong>{{ subcategoriaParaAtivar?.nome }}</strong>, é necessário que a {{ tipoParentInativo }} acima esteja ativa primeiro.</p>
          <div class="parent-inativo-info">
            <span class="parent-icon">{{ parentInativoIcon }}</span>
            <div class="parent-details">
              <strong>{{ parentInativoNome }}</strong>
              <span class="badge badge-danger">Inativa</span>
            </div>
          </div>
          <p class="modal-aviso-dica">💡 Ative primeiro a {{ tipoParentInativo }} <strong>{{ parentInativoNome }}</strong> para poder ativar esta subcategoria.</p>
        </div>
        <div class="modal-aviso-footer">
          <button type="button" class="btn btn-primary" (click)="fecharModalAviso()">Entendi</button>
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

    .subcategorias-existentes {
      margin-top: 30px;
      padding: 20px;
      background: #f8f9fa;
      border-radius: 8px;
      border: 1px solid #e9ecef;
    }

    .subcategorias-tree {
      margin-top: 15px;
    }

    .subcat-item {
      margin-bottom: 10px;
    }

    .subcat-header {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 10px 15px;
      background: white;
      border-radius: 4px;
      border: 1px solid #dee2e6;
    }

    .subcat-icon {
      font-size: 18px;
    }

    .subcat-nome {
      flex: 1;
      font-weight: 500;
    }

    .subcat-actions {
      display: flex;
      gap: 5px;
    }

    .subcat-children {
      margin-left: 30px;
      margin-top: 10px;
      padding-left: 15px;
      border-left: 2px solid #dee2e6;
    }

    .nivel1 .subcat-header {
      border-left: 4px solid #007bff;
    }

    .nivel2 .subcat-header {
      border-left: 4px solid #28a745;
    }

    .nivel3 .subcat-header {
      border-left: 4px solid #ffc107;
    }

    .btn-sm {
      padding: 3px 8px;
      font-size: 11px;
    }

    .categoria-row {
      cursor: pointer;
    }

    .categoria-row:hover {
      background-color: #f5f5f5;
    }

    .subcategorias-row {
      background-color: #f8f9fa;
    }

    .subcategorias-row td {
      padding: 0 !important;
    }

    .subcategorias-lista {
      padding: 15px 20px;
    }

    .sem-subcategorias {
      color: #6c757d;
      font-style: italic;
      padding: 10px;
    }

    .subcat-lista-item {
      padding: 8px 0;
    }

    .subcat-lista-header {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .subcat-lista-children {
      margin-left: 25px;
      padding-left: 10px;
      border-left: 2px dashed #dee2e6;
    }

    .badge-sm {
      font-size: 10px;
      padding: 2px 6px;
    }

    .modal-overlay {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: rgba(0, 0, 0, 0.5);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 1000;
    }

    .modal-aviso {
      background: white;
      border-radius: 12px;
      max-width: 450px;
      width: 90%;
      box-shadow: 0 10px 40px rgba(0, 0, 0, 0.3);
      animation: modalSlideIn 0.3s ease;
    }

    @keyframes modalSlideIn {
      from {
        opacity: 0;
        transform: translateY(-20px);
      }
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }

    .modal-aviso-header {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 20px;
      border-bottom: 1px solid #e9ecef;
      background: #fff3cd;
      border-radius: 12px 12px 0 0;
    }

    .modal-aviso-icon {
      font-size: 32px;
    }

    .modal-aviso-header h3 {
      margin: 0;
      color: #856404;
      font-size: 18px;
    }

    .modal-aviso-body {
      padding: 20px;
    }

    .modal-aviso-body p {
      margin: 0 0 15px 0;
      color: #333;
      line-height: 1.5;
    }

    .parent-inativo-info {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 15px;
      background: #f8d7da;
      border-radius: 8px;
      border: 1px solid #f5c6cb;
      margin-bottom: 15px;
    }

    .parent-icon {
      font-size: 28px;
    }

    .parent-details {
      display: flex;
      flex-direction: column;
      gap: 5px;
    }

    .parent-details strong {
      color: #721c24;
      font-size: 16px;
    }

    .modal-aviso-dica {
      background: #e7f3ff;
      padding: 12px;
      border-radius: 6px;
      border-left: 4px solid #007bff;
      font-size: 14px;
      color: #0056b3;
    }

    .modal-aviso-footer {
      padding: 15px 20px;
      border-top: 1px solid #e9ecef;
      text-align: right;
    }

    .modal-aviso-footer .btn {
      min-width: 100px;
    }

    .modal-transferencia {
      background: white;
      border-radius: 12px;
      max-width: 700px;
      width: 90%;
      max-height: 90vh;
      display: flex;
      flex-direction: column;
      box-shadow: 0 10px 40px rgba(0, 0, 0, 0.3);
      animation: modalSlideIn 0.3s ease;
    }

    .modal-transferencia-header {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 20px;
      border-bottom: 1px solid #e9ecef;
      background: #fff3cd;
      border-radius: 12px 12px 0 0;
    }

    .modal-transferencia-icon {
      font-size: 32px;
    }

    .modal-transferencia-header h3 {
      margin: 0;
      color: #856404;
      font-size: 18px;
    }

    .modal-transferencia-body {
      padding: 20px;
      overflow-y: auto;
      flex: 1;
    }

    .modal-transferencia-info {
      color: #6c757d;
      font-size: 14px;
      margin-bottom: 20px;
    }

    .produtos-lista {
      max-height: 400px;
      overflow-y: auto;
    }

    .produto-item {
      padding: 15px;
      border: 1px solid #dee2e6;
      border-radius: 8px;
      margin-bottom: 15px;
      background: #f8f9fa;
    }

    .produto-info {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 10px;
    }

    .produto-sku {
      color: #6c757d;
      font-size: 12px;
    }

    .produto-select {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .produto-select label {
      font-size: 12px;
      font-weight: 500;
      color: #495057;
    }

    .modal-transferencia-footer {
      padding: 15px 20px;
      border-top: 1px solid #e9ecef;
      display: flex;
      justify-content: flex-end;
      gap: 10px;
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
export class CategoriasComponent implements OnInit {
  categorias: any[] = [];
  categoriasFiltradas: any[] = [];
  filtrarPorUrl: boolean = false;
  mostrarFormulario: boolean = false;
  categoriaForm: FormGroup;
  editingId: number | null = null;
  mostrarSubcategoriaNivel1: boolean = false;
  mostrarSubcategoriaNivel2: boolean = false;
  mostrarSubcategoriaNivel3: boolean = false;
  
  // Para edição de subcategorias
  subcategoriasCategoria: any[] = [];
  mostrarFormSubcategoria: boolean = false;
  subcategoriaEditando: any = null;
  nivelAdicionando: number | null = null;
  parentIdAdicionando: number | null = null;
  
  // Modal de exclusão de subcategoria
  modalExclusaoSubcategoria: boolean = false;
  subcategoriaParaExcluir: any = null;
  nivelSubcategoriaParaExcluir: number | null = null;
  subcategoriasFilhasParaExcluir: any[] = [];
  produtosParaTransferirExclusao: any[] = [];
  
  // Modal de exclusão de categoria pai
  modalExclusaoCategoria: boolean = false;
  categoriaParaExcluir: any = null;
  subcategoriasParaExcluir: any[] = [];
  produtosParaTransferirExclusaoCategoria: any[] = [];
  
  // Para expandir na lista
  categoriaExpandida: number | null = null;
  
  // Para modal de aviso de ativação
  modalAvisoAtivacao: boolean = false;
  subcategoriaParaAtivar: any = null;
  tipoParentInativo: string = '';
  parentInativoNome: string = '';
  parentInativoIcon: string = '';
  
  // Dados da categoria sendo editada
  categoriaEditandoData: any = null;
  
  // Modal de aviso simples (substitui alert)
  mostrarModalAviso: boolean = false;
  tituloModalAviso: string = '';
  mensagemModalAviso: string = '';
  
  // Para modal de transferência de produtos
  modalTransferenciaProdutos: boolean = false;
  produtosParaTransferir: any[] = [];
  entidadeParaInativar: any = null;
  tipoEntidade: string = '';
  nivelEntidade: number = 0;
  categoriasAtivasParaTransferencia: any[] = [];
  subcategoriasNivel1Transferencia: any[][] = [];
  subcategoriasNivel2Transferencia: any[][] = [];
  subcategoriasNivel3Transferencia: any[][] = [];
  callbackInativar: (() => void) | null = null;
  
  // Para controle de geração automática de slug
  slugEditadoManualmente: boolean = false;
  slugEditadoManualmenteSubcat1: boolean = false;
  slugEditadoManualmenteSubcat2: boolean = false;
  slugEditadoManualmenteSubcat3: boolean = false;

  constructor(
    private apiService: ApiService,
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
  ) {
    this.categoriaForm = this.fb.group({
      nome: ['', Validators.required],
      slug: ['', Validators.required],
      descricao: ['', Validators.required],
      status: [true],
      // Subcategoria Nível 1
      subcat1Nome: [''],
      subcat1Slug: [''],
      subcat1Descricao: [''],
      subcat1Status: [true],
      // Subcategoria Nível 2
      subcat2Nome: [''],
      subcat2Slug: [''],
      subcat2Descricao: [''],
      subcat2Status: [true],
      // Subcategoria Nível 3
      subcat3Nome: [''],
      subcat3Slug: [''],
      subcat3Descricao: [''],
      subcat3Status: [true],
    });
  }

  ngOnInit() {
    this.carregarCategorias();
    
    // Verificar se há parâmetros na URL (vindo da busca do Dashboard)
    this.route.params.subscribe(params => {
      if (params['slug']) {
        const id = this.route.snapshot.queryParams['id'];
        if (id) {
          // Filtrar para mostrar apenas esta categoria
          this.filtrarPorUrl = true;
          this.apiService.getCategoria(+id).subscribe({
            next: (categoria) => {
              this.categoriasFiltradas = [categoria];
              this.editingId = null;
              this.cancelar();
            },
            error: (error) => {
              console.error('Erro ao buscar categoria por id:', error);
            },
          });
        }
      } else {
        this.filtrarPorUrl = false;
        if (this.categorias.length > 0) {
          this.categoriasFiltradas = this.categorias;
        }
      }
    });
  }

  carregarCategorias() {
    this.apiService.getCategorias().subscribe({
      next: (data) => {
        this.categorias = data.map((cat: any) => ({ ...cat, expandido: false }));
        // Se não estiver filtrando por URL, mostrar todas as categorias
        if (!this.filtrarPorUrl) {
          this.categoriasFiltradas = this.categorias;
        } else if (this.categoriasFiltradas.length > 0) {
          // Se estiver filtrando, manter apenas a categoria filtrada
          const categoriaId = this.categoriasFiltradas[0].id;
          this.categoriasFiltradas = this.categorias.filter((c: any) => c.id === categoriaId);
        }
      },
      error: (error: any) => {
        console.error('Erro ao carregar categorias:', error);
      },
    });
  }

  getTotalSubcategorias(categoria: any): number {
    let total = 0;
    if (categoria.subcategoriasNivel1) {
      total += categoria.subcategoriasNivel1.length;
      categoria.subcategoriasNivel1.forEach((sub1: any) => {
        if (sub1.subcategoriasNivel2) {
          total += sub1.subcategoriasNivel2.length;
          sub1.subcategoriasNivel2.forEach((sub2: any) => {
            if (sub2.subcategoriasNivel3) {
              total += sub2.subcategoriasNivel3.length;
            }
          });
        }
      });
    }
    return total;
  }

  toggleExpandir(categoriaId: number) {
    if (this.categoriaExpandida === categoriaId) {
      this.categoriaExpandida = null;
    } else {
      this.categoriaExpandida = categoriaId;
    }
  }

  verificarSubcategoriasCascata() {
    const subcat1Nome = this.categoriaForm.get('subcat1Nome')?.value;
    const subcat2Nome = this.categoriaForm.get('subcat2Nome')?.value;
    
    // Se não houver nome no nível 1, ocultar níveis 2 e 3
    if (!subcat1Nome || subcat1Nome.trim() === '') {
      this.mostrarSubcategoriaNivel2 = false;
      this.mostrarSubcategoriaNivel3 = false;
      this.categoriaForm.patchValue({
        subcat2Nome: '',
        subcat2Slug: '',
        subcat2Descricao: '',
        subcat3Nome: '',
        subcat3Slug: '',
        subcat3Descricao: '',
      });
    }
    
    // Se não houver nome no nível 2, ocultar nível 3
    if (!subcat2Nome || subcat2Nome.trim() === '') {
      this.mostrarSubcategoriaNivel3 = false;
      this.categoriaForm.patchValue({
        subcat3Nome: '',
        subcat3Slug: '',
        subcat3Descricao: '',
      });
    }
  }

  toggleSubcategoriaNivel1(event: any) {
    this.mostrarSubcategoriaNivel1 = event.target.checked;
    if (!event.target.checked) {
      this.mostrarSubcategoriaNivel2 = false;
      this.mostrarSubcategoriaNivel3 = false;
      this.categoriaForm.patchValue({
        subcat1Nome: '',
        subcat1Slug: '',
        subcat1Descricao: '',
        subcat2Nome: '',
        subcat2Slug: '',
        subcat2Descricao: '',
        subcat3Nome: '',
        subcat3Slug: '',
        subcat3Descricao: '',
      });
      this.slugEditadoManualmenteSubcat1 = false;
      this.slugEditadoManualmenteSubcat2 = false;
      this.slugEditadoManualmenteSubcat3 = false;
    }
  }

  toggleSubcategoriaNivel2(event: any) {
    // Só permite ativar se nível 1 estiver preenchido
    if (event.target.checked) {
      const subcat1Nome = this.categoriaForm.get('subcat1Nome')?.value;
      if (!subcat1Nome || subcat1Nome.trim() === '') {
        event.target.checked = false;
        this.mostrarModalAvisoSimples('Atenção', 'Por favor, preencha primeiro a Subcategoria Nível 1');
        return;
      }
    }
    
    this.mostrarSubcategoriaNivel2 = event.target.checked;
    if (!event.target.checked) {
      this.mostrarSubcategoriaNivel3 = false;
      this.categoriaForm.patchValue({
        subcat2Nome: '',
        subcat2Slug: '',
        subcat2Descricao: '',
        subcat3Nome: '',
        subcat3Slug: '',
        subcat3Descricao: '',
      });
      this.slugEditadoManualmenteSubcat2 = false;
      this.slugEditadoManualmenteSubcat3 = false;
    }
  }

  toggleSubcategoriaNivel3(event: any) {
    // Só permite ativar se nível 2 estiver preenchido
    if (event.target.checked) {
      const subcat2Nome = this.categoriaForm.get('subcat2Nome')?.value;
      if (!subcat2Nome || subcat2Nome.trim() === '') {
        event.target.checked = false;
        this.mostrarModalAvisoSimples('Atenção', 'Por favor, preencha primeiro a Subcategoria Nível 2');
        return;
      }
    }
    
    this.mostrarSubcategoriaNivel3 = event.target.checked;
    if (!event.target.checked) {
      this.categoriaForm.patchValue({
        subcat3Nome: '',
        subcat3Slug: '',
        subcat3Descricao: '',
      });
      this.slugEditadoManualmenteSubcat3 = false;
    }
  }

  carregarSubcategoriasCategoria(categoriaId: number) {
    this.apiService.getSubcategoriasNivel1(categoriaId).subscribe({
      next: (data) => {
        this.subcategoriasCategoria = data;
      },
      error: (error: any) => {
        console.error('Erro ao carregar subcategorias:', error);
        this.subcategoriasCategoria = [];
      },
    });
  }

  adicionarSubcategoriaNivel1() {
    // Verificar se já tem 3 subcategorias nível 1 (apenas se estiver editando)
    if (this.editingId && this.subcategoriasCategoria.length >= 3) {
      this.mostrarModalAvisoSimples('Limite Atingido', 'Limite de 3 Subcategorias Nível 1 atingido. Não é possível adicionar mais subcategorias nível 1.');
      return;
    }
    
    this.mostrarFormSubcategoria = true;
    this.subcategoriaEditando = null;
    this.nivelAdicionando = 1;
    this.parentIdAdicionando = this.editingId;
    this.slugEditadoManualmenteSubcat1 = false;
    this.categoriaForm.patchValue({
      subcat1Nome: '',
      subcat1Slug: '',
      subcat1Descricao: '',
      subcat1Status: true,
    });
  }

  adicionarNovaSubcategoriaNivel1() {
    // Verificar se já tem 3 subcategorias nível 1
    if (this.subcategoriasCategoria.length >= 3) {
      this.mostrarModalAvisoSimples('Limite Atingido', 'Limite de 3 Subcategorias Nível 1 atingido. Não é possível adicionar mais subcategorias nível 1.');
      return;
    }
    
    this.mostrarFormSubcategoria = true;
    this.subcategoriaEditando = null;
    this.nivelAdicionando = 1;
    this.parentIdAdicionando = this.editingId;
    this.slugEditadoManualmenteSubcat1 = false;
    this.categoriaForm.patchValue({
      subcat1Nome: '',
      subcat1Slug: '',
      subcat1Descricao: '',
      subcat1Status: true,
    });
  }

  adicionarSubcategoriaNivel2(subcat1: any) {
    this.mostrarFormSubcategoria = true;
    this.subcategoriaEditando = null;
    this.nivelAdicionando = 2;
    this.parentIdAdicionando = subcat1.id;
    this.slugEditadoManualmenteSubcat2 = false;
    this.categoriaForm.patchValue({
      subcat2Nome: '',
      subcat2Slug: '',
      subcat2Descricao: '',
      subcat2Status: true,
    });
  }

  adicionarSubcategoriaNivel3(subcat2: any) {
    this.mostrarFormSubcategoria = true;
    this.subcategoriaEditando = null;
    this.nivelAdicionando = 3;
    this.parentIdAdicionando = subcat2.id;
    this.slugEditadoManualmenteSubcat3 = false;
    this.categoriaForm.patchValue({
      subcat3Nome: '',
        subcat3Slug: '',
      subcat3Descricao: '',
      subcat3Status: true,
    });
  }

  editarSubcategoria(nivel: number, subcat: any) {
    this.mostrarFormSubcategoria = true;
    this.subcategoriaEditando = { ...subcat, nivel };
    this.nivelAdicionando = null;
    this.slugEditadoManualmenteSubcat1 = false;
    this.slugEditadoManualmenteSubcat2 = false;
    this.slugEditadoManualmenteSubcat3 = false;
    
    if (nivel === 1) {
      this.categoriaForm.patchValue({
        subcat1Nome: subcat.nome,
        subcat1Slug: subcat.slug || '',
        subcat1Descricao: subcat.descricao,
        subcat1Status: subcat.status,
      });
    } else if (nivel === 2) {
      this.categoriaForm.patchValue({
        subcat2Nome: subcat.nome,
        subcat2Slug: subcat.slug || '',
        subcat2Descricao: subcat.descricao,
        subcat2Status: subcat.status,
      });
    } else if (nivel === 3) {
      this.categoriaForm.patchValue({
        subcat3Nome: subcat.nome,
        subcat3Slug: subcat.slug || '',
        subcat3Descricao: subcat.descricao,
        subcat3Status: subcat.status,
      });
    }
  }

  cancelarSubcategoria() {
    this.mostrarFormSubcategoria = false;
    this.subcategoriaEditando = null;
    this.nivelAdicionando = null;
    this.parentIdAdicionando = null;
    this.slugEditadoManualmenteSubcat1 = false;
    this.slugEditadoManualmenteSubcat2 = false;
    this.slugEditadoManualmenteSubcat3 = false;
    this.categoriaForm.patchValue({
      subcat1Nome: '',
      subcat1Slug: '',
      subcat1Descricao: '',
      subcat1Status: true,
      subcat2Nome: '',
      subcat2Slug: '',
      subcat2Descricao: '',
      subcat2Status: true,
      subcat3Nome: '',
        subcat3Slug: '',
      subcat3Descricao: '',
      subcat3Status: true,
    });
  }

  salvarSubcategoria() {
    const formValue = this.categoriaForm.value;
    const novoStatus = formValue.subcat1Status;
    
    // Validação: não pode ativar se o pai estiver inativo
    if (this.subcategoriaEditando && novoStatus && !this.subcategoriaEditando.status) {
      const nivel = this.subcategoriaEditando.nivel;
      
      // Para nível 1, verificar se a categoria pai está ativa
      if (nivel === 1 && !this.categoriaEditandoData?.status) {
        this.mostrarModalAvisoAtivacao(
          { nome: formValue.subcat1Nome }, 
          'Categoria Pai', 
          this.categoriaEditandoData?.nome, 
          '📂'
        );
        return;
      }
      
      // Para nível 2, verificar se a subcategoria nível 1 pai está ativa
      if (nivel === 2) {
        const parentSubcat1 = this.encontrarParentSubcategoria(this.subcategoriaEditando.id, 2);
        if (parentSubcat1 && !parentSubcat1.status) {
          this.mostrarModalAvisoAtivacao(
            { nome: formValue.subcat1Nome }, 
            'Subcategoria Nível 1', 
            parentSubcat1.nome, 
            '📁'
          );
          return;
        }
      }
      
      // Para nível 3, verificar se a subcategoria nível 2 pai está ativa
      if (nivel === 3) {
        const parentSubcat2 = this.encontrarParentSubcategoria(this.subcategoriaEditando.id, 3);
        if (parentSubcat2 && !parentSubcat2.status) {
          this.mostrarModalAvisoAtivacao(
            { nome: formValue.subcat1Nome }, 
            'Subcategoria Nível 2', 
            parentSubcat2.nome, 
            '📄'
          );
          return;
        }
      }
    }
    
    const nivel = this.subcategoriaEditando?.nivel || this.nivelAdicionando || 1;
    const nomeField = nivel === 1 ? 'subcat1Nome' : nivel === 2 ? 'subcat2Nome' : 'subcat3Nome';
    const slugField = nivel === 1 ? 'subcat1Slug' : nivel === 2 ? 'subcat2Slug' : 'subcat3Slug';
    const descField = nivel === 1 ? 'subcat1Descricao' : nivel === 2 ? 'subcat2Descricao' : 'subcat3Descricao';
    const statusField = nivel === 1 ? 'subcat1Status' : nivel === 2 ? 'subcat2Status' : 'subcat3Status';
    
    const data = {
      nome: formValue[nomeField],
      slug: formValue[slugField] || this.criarSlug(formValue[nomeField]),
      descricao: formValue[descField],
      status: formValue[statusField],
    };

    if (this.subcategoriaEditando) {
      // Editar subcategoria existente
      const nivel = this.subcategoriaEditando.nivel;
      const id = this.subcategoriaEditando.id;
      
      if (nivel === 1) {
        this.apiService.updateSubcategoriaNivel1(id, data).subscribe({
          next: () => {
            this.carregarSubcategoriasCategoria(this.editingId!);
            this.carregarCategorias();
            this.cancelarSubcategoria();
            this.mostrarModalAvisoSimples('Sucesso', 'Subcategoria atualizada com sucesso!');
          },
          error: (error: any) => {
            this.mostrarModalAvisoSimples('Erro', error?.error?.message || 'Erro ao atualizar subcategoria');
          },
        });
      } else if (nivel === 2) {
        this.apiService.updateSubcategoriaNivel2(id, data).subscribe({
          next: () => {
            this.carregarSubcategoriasCategoria(this.editingId!);
            this.carregarCategorias();
            this.cancelarSubcategoria();
            this.mostrarModalAvisoSimples('Sucesso', 'Subcategoria atualizada com sucesso!');
          },
          error: (error: any) => {
            this.mostrarModalAvisoSimples('Erro', error?.error?.message || 'Erro ao atualizar subcategoria');
          },
        });
      } else if (nivel === 3) {
        this.apiService.updateSubcategoriaNivel3(id, data).subscribe({
          next: () => {
            this.carregarSubcategoriasCategoria(this.editingId!);
            this.carregarCategorias();
            this.cancelarSubcategoria();
            this.mostrarModalAvisoSimples('Sucesso', 'Subcategoria atualizada com sucesso!');
          },
          error: (error: any) => {
            this.mostrarModalAvisoSimples('Erro', error?.error?.message || 'Erro ao atualizar subcategoria');
          },
        });
      }
    } else if (this.nivelAdicionando) {
      // Criar nova subcategoria
      if (this.nivelAdicionando === 1) {
        // Verificar limite de 3 subcategorias nível 1
        if (this.subcategoriasCategoria.length >= 3) {
          this.mostrarModalAvisoSimples('Limite Atingido', 'Limite de 3 Subcategorias Nível 1 atingido. Não é possível adicionar mais subcategorias nível 1.');
          return;
        }
        
        const createData = { ...data, categoriaId: this.editingId };
        this.apiService.createSubcategoriaNivel1(createData).subscribe({
          next: () => {
            this.carregarSubcategoriasCategoria(this.editingId!);
            this.carregarCategorias();
            this.cancelarSubcategoria();
            this.mostrarModalAvisoSimples('Sucesso', 'Subcategoria criada com sucesso!');
          },
          error: (error: any) => {
            this.mostrarModalAvisoSimples('Erro', error?.error?.message || 'Erro ao criar subcategoria');
          },
        });
      } else if (this.nivelAdicionando === 2) {
        const createData = { ...data, subcategoriaNivel1Id: this.parentIdAdicionando };
        this.apiService.createSubcategoriaNivel2(createData).subscribe({
          next: () => {
            this.carregarSubcategoriasCategoria(this.editingId!);
            this.carregarCategorias();
            this.cancelarSubcategoria();
            this.mostrarModalAvisoSimples('Sucesso', 'Subcategoria criada com sucesso!');
          },
          error: (error: any) => {
            this.mostrarModalAvisoSimples('Erro', error?.error?.message || 'Erro ao criar subcategoria');
          },
        });
      } else if (this.nivelAdicionando === 3) {
        const createData = { ...data, subcategoriaNivel2Id: this.parentIdAdicionando };
        this.apiService.createSubcategoriaNivel3(createData).subscribe({
          next: () => {
            this.carregarSubcategoriasCategoria(this.editingId!);
            this.carregarCategorias();
            this.cancelarSubcategoria();
            this.mostrarModalAvisoSimples('Sucesso', 'Subcategoria criada com sucesso!');
          },
          error: (error: any) => {
            this.mostrarModalAvisoSimples('Erro', error?.error?.message || 'Erro ao criar subcategoria');
          },
        });
      }
    }
  }

  toggleStatusSubcategoria(nivel: number, subcat: any, parent: any) {
    const novoStatus = !subcat.status;
    
    // Se está inativando, verificar produtos vinculados
    if (!novoStatus) {
      // Buscar produtos vinculados a esta subcategoria
      let filtro: any = {};
      if (nivel === 1) {
        filtro = { subcategoriaNivel1Id: subcat.id };
      } else if (nivel === 2) {
        filtro = { subcategoriaNivel2Id: subcat.id };
      } else if (nivel === 3) {
        filtro = { subcategoriaNivel3Id: subcat.id };
      }

      this.apiService.getProdutos(filtro).subscribe({
        next: (produtos: any[]) => {
          if (produtos.length > 0) {
            // Mostrar modal de transferência
            const tipoEntidade = `Subcategoria Nível ${nivel}`;
            this.prepararModalTransferencia(subcat, tipoEntidade, nivel, produtos, () => {
              // Após transferir, inativar a subcategoria
              const data = { status: false };
              if (nivel === 1) {
                this.apiService.updateSubcategoriaNivel1(subcat.id, data).subscribe({
                  next: () => {
                    subcat.status = false;
                    this.carregarSubcategoriasCategoria(this.editingId!);
                    this.carregarCategorias();
                  },
                  error: (error: any) => {
                    this.mostrarModalAvisoSimples('Erro', error?.error?.message || 'Erro ao inativar subcategoria');
                  },
                });
              } else if (nivel === 2) {
                this.apiService.updateSubcategoriaNivel2(subcat.id, data).subscribe({
                  next: () => {
                    subcat.status = false;
                    this.carregarSubcategoriasCategoria(this.editingId!);
                    this.carregarCategorias();
                  },
                  error: (error: any) => {
                    this.mostrarModalAvisoSimples('Erro', error?.error?.message || 'Erro ao inativar subcategoria');
                  },
                });
              } else if (nivel === 3) {
                this.apiService.updateSubcategoriaNivel3(subcat.id, data).subscribe({
                  next: () => {
                    subcat.status = false;
                    this.carregarSubcategoriasCategoria(this.editingId!);
                    this.carregarCategorias();
                  },
                  error: (error: any) => {
                    this.mostrarModalAvisoSimples('Erro', error?.error?.message || 'Erro ao inativar subcategoria');
                  },
                });
              }
            });
    } else {
            // Não há produtos, pode inativar diretamente
            this.executarInativacaoSubcategoria(nivel, subcat);
          }
        },
        error: (error: any) => {
          console.error('Erro ao buscar produtos:', error);
          this.mostrarModalAvisoSimples('Erro', 'Erro ao verificar produtos vinculados');
        },
      });
      return;
    }
    
    // Validação: não pode ativar se o pai estiver inativo
    if (novoStatus) {
      // Para nível 1, verificar se a categoria pai está ativa
      if (nivel === 1) {
        const categoriaAtiva = this.categoriaEditandoData?.status;
        if (!categoriaAtiva) {
          this.mostrarModalAvisoAtivacao(subcat, 'Categoria Pai', this.categoriaEditandoData?.nome || this.categoriaForm.get('nome')?.value, '📂');
          return;
        }
      }
      // Para nível 2 e 3, verificar se o pai direto está ativo
      if ((nivel === 2 || nivel === 3) && parent && !parent.status) {
        const tipoParent = nivel === 2 ? 'Subcategoria Nível 1' : 'Subcategoria Nível 2';
        const iconParent = nivel === 2 ? '📁' : '📄';
        this.mostrarModalAvisoAtivacao(subcat, tipoParent, parent.nome, iconParent);
        return;
      }
    }

    const data = { status: novoStatus };

    if (nivel === 1) {
      this.apiService.updateSubcategoriaNivel1(subcat.id, data).subscribe({
        next: () => {
          // Atualizar o status na lista local antes de recarregar
          subcat.status = novoStatus;
          this.carregarSubcategoriasCategoria(this.editingId!);
          // Atualizar a lista de categorias para refletir mudanças na tabela
          this.carregarCategorias();
          this.mostrarModalAvisoSimples('Sucesso', `Subcategoria ${novoStatus ? 'ativada' : 'inativada'} com sucesso!`);
        },
        error: (error: any) => {
          this.mostrarModalAvisoSimples('Erro', error?.error?.message || 'Erro ao alterar status da subcategoria');
        },
      });
    } else if (nivel === 2) {
      this.apiService.updateSubcategoriaNivel2(subcat.id, data).subscribe({
        next: () => {
          // Atualizar o status na lista local antes de recarregar
          subcat.status = novoStatus;
          this.carregarSubcategoriasCategoria(this.editingId!);
          // Atualizar a lista de categorias para refletir mudanças na tabela
          this.carregarCategorias();
          this.mostrarModalAvisoSimples('Sucesso', `Subcategoria ${novoStatus ? 'ativada' : 'inativada'} com sucesso!`);
        },
        error: (error: any) => {
          this.mostrarModalAvisoSimples('Erro', error?.error?.message || 'Erro ao alterar status da subcategoria');
        },
      });
    } else if (nivel === 3) {
      this.apiService.updateSubcategoriaNivel3(subcat.id, data).subscribe({
        next: () => {
          // Atualizar o status na lista local antes de recarregar
          subcat.status = novoStatus;
          this.carregarSubcategoriasCategoria(this.editingId!);
          // Atualizar a lista de categorias para refletir mudanças na tabela
          this.carregarCategorias();
          this.mostrarModalAvisoSimples('Sucesso', `Subcategoria ${novoStatus ? 'ativada' : 'inativada'} com sucesso!`);
        },
        error: (error: any) => {
          this.mostrarModalAvisoSimples('Erro', error?.error?.message || 'Erro ao alterar status da subcategoria');
        },
      });
    }
  }

  mostrarModalAvisoAtivacao(subcat: any, tipoParent: string, nomeParent: string, iconParent: string) {
    this.subcategoriaParaAtivar = subcat;
    this.tipoParentInativo = tipoParent;
    this.parentInativoNome = nomeParent;
    this.parentInativoIcon = iconParent;
    this.modalAvisoAtivacao = true;
  }

  fecharModalAviso() {
    this.modalAvisoAtivacao = false;
    this.subcategoriaParaAtivar = null;
    this.tipoParentInativo = '';
    this.parentInativoNome = '';
    this.parentInativoIcon = '';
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

  encontrarParentSubcategoria(subcatId: number, nivel: number): any {
    // Para nível 2, encontrar a subcategoria nível 1 pai
    if (nivel === 2) {
      for (const subcat1 of this.subcategoriasCategoria) {
        if (subcat1.subcategoriasNivel2) {
          const found = subcat1.subcategoriasNivel2.find((s2: any) => s2.id === subcatId);
          if (found) {
            return subcat1;
          }
        }
      }
    }
    
    // Para nível 3, encontrar a subcategoria nível 2 pai
    if (nivel === 3) {
      for (const subcat1 of this.subcategoriasCategoria) {
        if (subcat1.subcategoriasNivel2) {
          for (const subcat2 of subcat1.subcategoriasNivel2) {
            if (subcat2.subcategoriasNivel3) {
              const found = subcat2.subcategoriasNivel3.find((s3: any) => s3.id === subcatId);
              if (found) {
                return subcat2;
              }
            }
          }
        }
      }
    }
    
    return null;
  }

  excluirSubcategoria(nivel: number, id: number) {
    // Buscar a subcategoria completa para verificar subcategorias filhas e produtos
    let subcategoria: any = null;
    let subcategoriasFilhas: any[] = [];
    let produtosVinculados: any[] = [];

    // Encontrar a subcategoria na lista
    if (nivel === 1) {
      subcategoria = this.subcategoriasCategoria.find((s: any) => s.id === id);
      if (subcategoria) {
        subcategoriasFilhas = [
          ...(subcategoria.subcategoriasNivel2 || []),
          ...(subcategoria.subcategoriasNivel2 || []).flatMap((s2: any) => s2.subcategoriasNivel3 || [])
        ];
      }
    } else if (nivel === 2) {
      for (const subcat1 of this.subcategoriasCategoria) {
        subcategoria = subcat1.subcategoriasNivel2?.find((s: any) => s.id === id);
        if (subcategoria) {
          subcategoriasFilhas = subcategoria.subcategoriasNivel3 || [];
          break;
        }
      }
    } else if (nivel === 3) {
      for (const subcat1 of this.subcategoriasCategoria) {
        for (const subcat2 of subcat1.subcategoriasNivel2 || []) {
          subcategoria = subcat2.subcategoriasNivel3?.find((s: any) => s.id === id);
          if (subcategoria) {
            break;
          }
        }
        if (subcategoria) break;
      }
    }

    if (!subcategoria) {
      this.mostrarModalAvisoSimples('Erro', 'Subcategoria não encontrada');
      return;
    }

    // Buscar produtos vinculados
    let filtro: any = {};
    if (nivel === 1) {
      filtro = { subcategoriaNivel1Id: id };
    } else if (nivel === 2) {
      filtro = { subcategoriaNivel2Id: id };
    } else if (nivel === 3) {
      filtro = { subcategoriaNivel3Id: id };
    }

    this.apiService.getProdutos(filtro).subscribe({
      next: (produtos: any[]) => {
        produtosVinculados = produtos;

        // Preparar modal de exclusão
        this.prepararModalExclusao(subcategoria, nivel, subcategoriasFilhas, produtosVinculados);
      },
      error: (error: any) => {
        console.error('Erro ao buscar produtos:', error);
        // Mesmo com erro, preparar modal sem produtos
        this.prepararModalExclusao(subcategoria, nivel, subcategoriasFilhas, []);
      },
    });
  }

  prepararModalExclusao(subcategoria: any, nivel: number, subcategoriasFilhas: any[], produtos: any[]) {
    this.subcategoriaParaExcluir = subcategoria;
    this.nivelSubcategoriaParaExcluir = nivel;
    this.subcategoriasFilhasParaExcluir = subcategoriasFilhas;
    this.produtosParaTransferirExclusao = produtos.map(p => ({
      ...p,
      novaCategoriaId: null,
      novaSubcategoriaNivel1Id: null,
      novaSubcategoriaNivel2Id: null,
      novaSubcategoriaNivel3Id: null,
    }));

    // Carregar categorias ativas para transferência (se houver produtos)
    if (produtos.length > 0) {
      this.apiService.getCategoriasAtivas().subscribe({
        next: (categorias) => {
          this.categoriasAtivasParaTransferencia = categorias;
          this.subcategoriasNivel1Transferencia = new Array(produtos.length).fill([]);
          this.subcategoriasNivel2Transferencia = new Array(produtos.length).fill([]);
          this.subcategoriasNivel3Transferencia = new Array(produtos.length).fill([]);
          this.modalExclusaoSubcategoria = true;
        },
        error: (error: any) => {
          console.error('Erro ao carregar categorias:', error);
          this.mostrarModalAvisoSimples('Erro', 'Erro ao carregar categorias para transferência');
        },
      });
    } else {
      this.modalExclusaoSubcategoria = true;
    }
  }

  confirmarExclusaoSubcategoria() {
    // Se houver produtos, verificar se todos têm categoria selecionada
    if (this.produtosParaTransferirExclusao.length > 0) {
      const todosTemCategoria = this.produtosParaTransferirExclusao.every(p => p.novaCategoriaId !== null);
      if (!todosTemCategoria) {
        this.mostrarModalAvisoSimples('Atenção', 'Por favor, selecione uma categoria ativa para todos os produtos antes de excluir.');
        return;
      }

      // Transferir produtos primeiro
      this.transferirProdutosExclusao().then(() => {
        this.executarExclusaoSubcategoria();
      }).catch((error) => {
        this.mostrarModalAvisoSimples('Erro', 'Erro ao transferir produtos: ' + (error?.message || 'Erro desconhecido'));
      });
    } else {
      // Se não houver produtos, pode excluir mesmo com subcategorias filhas
      this.executarExclusaoSubcategoria();
    }
  }

  transferirProdutosExclusao(): Promise<void> {
    return new Promise((resolve, reject) => {
      if (this.produtosParaTransferirExclusao.length === 0) {
        resolve();
        return;
      }

      const transferencias = this.produtosParaTransferirExclusao.map(produto => {
        const data: any = {
          categoriaId: +produto.novaCategoriaId,
        };

        if (produto.novaSubcategoriaNivel1Id) {
          data.subcategoriaNivel1Id = +produto.novaSubcategoriaNivel1Id;
        }
        if (produto.novaSubcategoriaNivel2Id) {
          data.subcategoriaNivel2Id = +produto.novaSubcategoriaNivel2Id;
        }
        if (produto.novaSubcategoriaNivel3Id) {
          data.subcategoriaNivel3Id = +produto.novaSubcategoriaNivel3Id;
        }

        return this.apiService.updateProduto(produto.id, data);
      });

      forkJoin(transferencias).subscribe({
        next: () => resolve(),
        error: (error) => reject(error)
      });
    });
  }

  executarExclusaoSubcategoria() {
    const nivel = this.nivelSubcategoriaParaExcluir;
    const id = this.subcategoriaParaExcluir.id;

    if (nivel === 1) {
      this.apiService.deleteSubcategoriaNivel1(id).subscribe({
        next: () => {
          this.carregarSubcategoriasCategoria(this.editingId!);
          this.carregarCategorias();
          this.fecharModalExclusao();
          this.mostrarModalAvisoSimples('Sucesso', 'Subcategoria excluída com sucesso!');
        },
        error: (error: any) => {
          this.mostrarModalAvisoSimples('Erro', error?.error?.message || 'Erro ao excluir subcategoria');
        },
      });
    } else if (nivel === 2) {
      this.apiService.deleteSubcategoriaNivel2(id).subscribe({
        next: () => {
          this.carregarSubcategoriasCategoria(this.editingId!);
          this.carregarCategorias();
          this.fecharModalExclusao();
          this.mostrarModalAvisoSimples('Sucesso', 'Subcategoria excluída com sucesso!');
        },
        error: (error: any) => {
          this.mostrarModalAvisoSimples('Erro', error?.error?.message || 'Erro ao excluir subcategoria');
        },
      });
    } else if (nivel === 3) {
      this.apiService.deleteSubcategoriaNivel3(id).subscribe({
        next: () => {
          this.carregarSubcategoriasCategoria(this.editingId!);
          this.carregarCategorias();
          this.fecharModalExclusao();
          this.mostrarModalAvisoSimples('Sucesso', 'Subcategoria excluída com sucesso!');
        },
        error: (error: any) => {
          this.mostrarModalAvisoSimples('Erro', error?.error?.message || 'Erro ao excluir subcategoria');
        },
      });
    }
  }

  fecharModalExclusao() {
    this.modalExclusaoSubcategoria = false;
    this.subcategoriaParaExcluir = null;
    this.nivelSubcategoriaParaExcluir = null;
    this.subcategoriasFilhasParaExcluir = [];
    this.produtosParaTransferirExclusao = [];
  }

  salvar() {
    if (this.categoriaForm.valid) {
      const formValue = this.categoriaForm.value;
      
      // Preparar dados da categoria
      const data: any = {
        nome: formValue.nome,
        slug: formValue.slug || this.criarSlug(formValue.nome),
        descricao: formValue.descricao,
        status: formValue.status,
      };

      // Adicionar subcategorias se fornecidas (apenas na criação)
      if (!this.editingId && this.mostrarSubcategoriaNivel1) {
        const subcat1: any = {
          nome: formValue.subcat1Nome,
          slug: formValue.subcat1Slug || this.criarSlug(formValue.subcat1Nome),
          descricao: formValue.subcat1Descricao,
          status: formValue.subcat1Status,
        };

        if (this.mostrarSubcategoriaNivel2 && formValue.subcat2Nome) {
          const subcat2: any = {
            nome: formValue.subcat2Nome,
            slug: formValue.subcat2Slug || this.criarSlug(formValue.subcat2Nome),
            descricao: formValue.subcat2Descricao,
            status: formValue.subcat2Status,
          };

          if (this.mostrarSubcategoriaNivel3 && formValue.subcat3Nome) {
            subcat2.subcategoriaNivel3 = {
              nome: formValue.subcat3Nome,
              slug: formValue.subcat3Slug || this.criarSlug(formValue.subcat3Nome),
              descricao: formValue.subcat3Descricao,
              status: formValue.subcat3Status,
            };
          }

          subcat1.subcategoriaNivel2 = subcat2;
        }

        data.subcategoriaNivel1 = subcat1;
      }

      if (this.editingId) {
        this.apiService.updateCategoria(this.editingId, data).subscribe({
          next: (categoriaAtualizada) => {
            // Atualizar os dados da categoria sendo editada
            this.categoriaEditandoData = {
              ...this.categoriaEditandoData,
              ...data,
              status: formValue.status,
            };
            // Recarregar categorias na lista
            this.carregarCategorias();
            // Recarregar subcategorias para ter dados atualizados
            if (this.editingId !== null) {
              this.carregarSubcategoriasCategoria(this.editingId);
            }
            this.fecharFormulario();
          },
          error: (error: any) => {
            console.error('Erro ao atualizar categoria:', error);
            this.mostrarModalAvisoSimples('Erro', error?.error?.message || 'Erro ao atualizar categoria');
          },
        });
      } else {
        this.apiService.createCategoria(data).subscribe({
          next: () => {
            this.carregarCategorias();
            this.fecharFormulario();
          },
          error: (error: any) => {
            console.error('Erro ao criar categoria:', error);
            this.mostrarModalAvisoSimples('Erro', error?.error?.message || 'Erro ao criar categoria');
          },
        });
      }
    }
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

  editar(categoria: any) {
    this.mostrarFormulario = true;
    this.editingId = categoria.id;
    this.categoriaEditandoData = categoria;
    this.slugEditadoManualmente = false;
    this.categoriaForm.patchValue({
      nome: categoria.nome,
      slug: categoria.slug || '',
      descricao: categoria.descricao,
      status: categoria.status,
    });
    this.carregarSubcategoriasCategoria(categoria.id);
  }

  cancelar() {
    this.editingId = null;
    this.categoriaEditandoData = null;
    this.mostrarSubcategoriaNivel1 = false;
    this.mostrarSubcategoriaNivel2 = false;
    this.mostrarSubcategoriaNivel3 = false;
    this.mostrarFormSubcategoria = false;
    this.subcategoriaEditando = null;
    this.nivelAdicionando = null;
    this.parentIdAdicionando = null;
    this.subcategoriasCategoria = [];
    this.slugEditadoManualmente = false;
    this.slugEditadoManualmenteSubcat1 = false;
    this.slugEditadoManualmenteSubcat2 = false;
    this.slugEditadoManualmenteSubcat3 = false;
    this.categoriaForm.reset({ 
      status: true,
      subcat1Status: true,
      subcat2Status: true,
      subcat3Status: true,
    });
  }

  toggleStatus(categoria: any) {
    const novoStatus = !categoria.status;
    
    if (categoria.status) {
      // Verificar se há produtos vinculados antes de inativar
      this.apiService.getProdutosESubcategoriasCategoria(categoria.id).subscribe({
        next: (info: any) => {
          const todosProdutos = [...(info.produtos || []), ...(info.produtosSubcategorias || [])];
          
          if (todosProdutos.length > 0) {
            // Mostrar modal de transferência
            this.prepararModalTransferencia(categoria, 'Categoria', 0, todosProdutos, () => {
      this.apiService.inativarCategoria(categoria.id).subscribe({
        next: () => {
          this.carregarCategorias();
                  if (this.editingId === categoria.id && this.editingId !== null) {
                    this.categoriaEditandoData = { ...this.categoriaEditandoData, status: false };
                    this.categoriaForm.patchValue({ status: false });
                  }
        },
        error: (error: any) => {
          console.error('Erro ao inativar categoria:', error);
          this.mostrarModalAvisoSimples('Erro', error?.error?.message || 'Erro ao inativar categoria');
                },
              });
            });
          } else {
            // Não há produtos, pode inativar diretamente
            this.apiService.inativarCategoria(categoria.id).subscribe({
              next: () => {
                this.carregarCategorias();
                // Se estiver editando esta categoria, atualizar os dados
                if (this.editingId === categoria.id && this.editingId !== null) {
                  this.categoriaEditandoData = { ...this.categoriaEditandoData, status: false };
                  this.categoriaForm.patchValue({ status: false });
                }
              },
              error: (error: any) => {
                console.error('Erro ao inativar categoria:', error);
                this.mostrarModalAvisoSimples('Erro', error?.error?.message || 'Erro ao inativar categoria');
              },
            });
          }
        },
        error: (error: any) => {
          console.error('Erro ao buscar produtos:', error);
          this.mostrarModalAvisoSimples('Erro', 'Erro ao verificar produtos vinculados');
        },
      });
    } else {
      this.apiService.updateCategoria(categoria.id, { status: true }).subscribe({
        next: () => {
          this.carregarCategorias();
          // Se estiver editando esta categoria, atualizar os dados
          if (this.editingId === categoria.id && this.editingId !== null) {
            this.categoriaEditandoData = { ...this.categoriaEditandoData, status: true };
            this.categoriaForm.patchValue({ status: true });
            // Recarregar subcategorias para refletir mudanças
            this.carregarSubcategoriasCategoria(this.editingId!);
          }
        },
        error: (error: any) => {
          console.error('Erro ao ativar categoria:', error);
          this.mostrarModalAvisoSimples('Erro', error?.error?.message || 'Erro ao ativar categoria');
        },
      });
    }
  }

  executarInativacaoSubcategoria(nivel: number, subcat: any) {
    const data = { status: false };
    
    if (nivel === 1) {
      this.apiService.updateSubcategoriaNivel1(subcat.id, data).subscribe({
        next: () => {
          subcat.status = false;
          this.carregarSubcategoriasCategoria(this.editingId!);
          this.carregarCategorias();
          this.mostrarModalAvisoSimples('Sucesso', 'Subcategoria inativada com sucesso!');
        },
        error: (error: any) => {
          this.mostrarModalAvisoSimples('Erro', error?.error?.message || 'Erro ao inativar subcategoria');
        },
      });
    } else if (nivel === 2) {
      this.apiService.updateSubcategoriaNivel2(subcat.id, data).subscribe({
        next: () => {
          subcat.status = false;
          this.carregarSubcategoriasCategoria(this.editingId!);
          this.carregarCategorias();
          this.mostrarModalAvisoSimples('Sucesso', 'Subcategoria inativada com sucesso!');
        },
        error: (error: any) => {
          this.mostrarModalAvisoSimples('Erro', error?.error?.message || 'Erro ao inativar subcategoria');
        },
      });
    } else if (nivel === 3) {
      this.apiService.updateSubcategoriaNivel3(subcat.id, data).subscribe({
        next: () => {
          subcat.status = false;
          this.carregarSubcategoriasCategoria(this.editingId!);
          this.carregarCategorias();
          this.mostrarModalAvisoSimples('Sucesso', 'Subcategoria inativada com sucesso!');
        },
        error: (error: any) => {
          this.mostrarModalAvisoSimples('Erro', error?.error?.message || 'Erro ao inativar subcategoria');
        },
      });
    }
  }

  prepararModalTransferencia(entidade: any, tipo: string, nivel: number, produtos: any[], callback: () => void) {
    this.entidadeParaInativar = entidade;
    this.tipoEntidade = tipo;
    this.nivelEntidade = nivel;
    this.produtosParaTransferir = produtos.map(p => ({
      ...p,
      novaCategoriaId: null,
      novaSubcategoriaNivel1Id: null,
      novaSubcategoriaNivel2Id: null,
      novaSubcategoriaNivel3Id: null,
    }));
    this.callbackInativar = callback;
    
    // Carregar categorias ativas para transferência
    this.apiService.getCategoriasAtivas().subscribe({
      next: (categorias) => {
        this.categoriasAtivasParaTransferencia = categorias.filter((c: any) => c.id !== entidade.id);
        this.subcategoriasNivel1Transferencia = new Array(produtos.length).fill([]);
        this.subcategoriasNivel2Transferencia = new Array(produtos.length).fill([]);
        this.subcategoriasNivel3Transferencia = new Array(produtos.length).fill([]);
        this.modalTransferenciaProdutos = true;
      },
      error: (error: any) => {
        console.error('Erro ao carregar categorias:', error);
        this.mostrarModalAvisoSimples('Erro', 'Erro ao carregar categorias para transferência');
      },
    });
  }

  onCategoriaTransferenciaChange(produto: any, index: number) {
    // Converter categoriaId para número
    produto.novaCategoriaId = produto.novaCategoriaId ? +produto.novaCategoriaId : null;
    produto.novaSubcategoriaNivel1Id = null;
    produto.novaSubcategoriaNivel2Id = null;
    produto.novaSubcategoriaNivel3Id = null;
    
    if (produto.novaCategoriaId) {
      this.apiService.getSubcategoriasNivel1Ativas(produto.novaCategoriaId).subscribe({
        next: (subcats) => {
          this.subcategoriasNivel1Transferencia[index] = subcats || [];
          this.subcategoriasNivel2Transferencia[index] = [];
          this.subcategoriasNivel3Transferencia[index] = [];
        },
        error: (error) => {
          console.error('Erro ao carregar subcategorias nível 1:', error);
          this.subcategoriasNivel1Transferencia[index] = [];
        },
      });
    } else {
      this.subcategoriasNivel1Transferencia[index] = [];
      this.subcategoriasNivel2Transferencia[index] = [];
      this.subcategoriasNivel3Transferencia[index] = [];
    }
  }

  onSubcategoria1TransferenciaChange(produto: any, index: number) {
    // Converter subcategoriaNivel1Id para número
    produto.novaSubcategoriaNivel1Id = produto.novaSubcategoriaNivel1Id ? +produto.novaSubcategoriaNivel1Id : null;
    produto.novaSubcategoriaNivel2Id = null;
    produto.novaSubcategoriaNivel3Id = null;
    
    if (produto.novaSubcategoriaNivel1Id) {
      this.apiService.getSubcategoriasNivel2Ativas(produto.novaSubcategoriaNivel1Id).subscribe({
        next: (subcats) => {
          this.subcategoriasNivel2Transferencia[index] = subcats || [];
          this.subcategoriasNivel3Transferencia[index] = [];
        },
        error: (error) => {
          console.error('Erro ao carregar subcategorias nível 2:', error);
          this.subcategoriasNivel2Transferencia[index] = [];
        },
      });
    } else {
      this.subcategoriasNivel2Transferencia[index] = [];
      this.subcategoriasNivel3Transferencia[index] = [];
    }
  }

  onSubcategoria2TransferenciaChange(produto: any, index: number) {
    // Converter subcategoriaNivel2Id para número
    produto.novaSubcategoriaNivel2Id = produto.novaSubcategoriaNivel2Id ? +produto.novaSubcategoriaNivel2Id : null;
    produto.novaSubcategoriaNivel3Id = null;
    
    if (produto.novaSubcategoriaNivel2Id) {
      this.apiService.getSubcategoriasNivel3Ativas(produto.novaSubcategoriaNivel2Id).subscribe({
        next: (subcats) => {
          this.subcategoriasNivel3Transferencia[index] = subcats || [];
        },
        error: (error) => {
          console.error('Erro ao carregar subcategorias nível 3:', error);
          this.subcategoriasNivel3Transferencia[index] = [];
        },
      });
    } else {
      this.subcategoriasNivel3Transferencia[index] = [];
    }
  }

  todosProdutosTemCategoriaSelecionada(): boolean {
    return this.produtosParaTransferir.every(p => p.novaCategoriaId !== null);
  }

  todosProdutosTemCategoriaSelecionadaExclusao(): boolean {
    return this.produtosParaTransferirExclusao.every(p => p.novaCategoriaId !== null);
  }

  todosProdutosTemCategoriaSelecionadaExclusaoCategoria(): boolean {
    return this.produtosParaTransferirExclusaoCategoria.every(p => p.novaCategoriaId !== null);
  }

  confirmarTransferenciaEInativar() {
    // Transferir apenas os produtos que têm categoria selecionada (opcional)
    const produtosParaTransferir = this.produtosParaTransferir.filter(p => p.novaCategoriaId !== null);
    
    // Se não há produtos para transferir, apenas inativar
    if (produtosParaTransferir.length === 0) {
      if (this.callbackInativar) {
        this.callbackInativar();
      }
      this.fecharModalTransferencia();
      this.mostrarModalAvisoSimples('Sucesso', 'Entidade inativada com sucesso! Os produtos permanecerão vinculados à entidade inativa.');
      return;
    }

    let transferenciasCompletas = 0;
    const totalTransferencias = produtosParaTransferir.length;
    let erroOcorrido = false;

    produtosParaTransferir.forEach((produto) => {
      // Garantir hierarquia correta: se tem nível 3, precisa ter nível 2 e 1
      // Se tem nível 2, precisa ter nível 1
      if (produto.novaSubcategoriaNivel3Id && !produto.novaSubcategoriaNivel2Id) {
        this.mostrarModalAvisoSimples('Atenção', `Produto ${produto.nome}: Para usar Subcategoria Nível 3, é necessário selecionar também Nível 2 e Nível 1`);
        erroOcorrido = true;
        transferenciasCompletas++;
        if (transferenciasCompletas === totalTransferencias) {
          this.processarFinalizacaoTransferencia(erroOcorrido);
        }
        return;
      }
      
      if (produto.novaSubcategoriaNivel2Id && !produto.novaSubcategoriaNivel1Id) {
        this.mostrarModalAvisoSimples('Atenção', `Produto ${produto.nome}: Para usar Subcategoria Nível 2, é necessário selecionar também Nível 1`);
        erroOcorrido = true;
        transferenciasCompletas++;
        if (transferenciasCompletas === totalTransferencias) {
          this.processarFinalizacaoTransferencia(erroOcorrido);
        }
        return;
      }

      const data: any = {
        categoriaId: +produto.novaCategoriaId, // Converter para número
      };
      
      // Enviar subcategorias: null se explicitamente não selecionadas, undefined se não foi alterado
      // Mas como estamos fazendo transferência, sempre enviamos explicitamente
      // Converter para número se tiver valor, senão null
      if (produto.novaSubcategoriaNivel1Id !== null && produto.novaSubcategoriaNivel1Id !== undefined) {
        data.subcategoriaNivel1Id = +produto.novaSubcategoriaNivel1Id;
      } else {
        data.subcategoriaNivel1Id = null;
      }
      
      if (produto.novaSubcategoriaNivel2Id !== null && produto.novaSubcategoriaNivel2Id !== undefined) {
        data.subcategoriaNivel2Id = +produto.novaSubcategoriaNivel2Id;
      } else {
        data.subcategoriaNivel2Id = null;
      }
      
      if (produto.novaSubcategoriaNivel3Id !== null && produto.novaSubcategoriaNivel3Id !== undefined) {
        data.subcategoriaNivel3Id = +produto.novaSubcategoriaNivel3Id;
      } else {
        data.subcategoriaNivel3Id = null;
      }

      console.log(`Transferindo produto ${produto.nome} (ID: ${produto.id}):`, data);

      this.apiService.updateProduto(produto.id, data).subscribe({
        next: () => {
          transferenciasCompletas++;
          if (transferenciasCompletas === totalTransferencias) {
            this.processarFinalizacaoTransferencia(erroOcorrido);
          }
        },
        error: (error: any) => {
          console.error('Erro ao transferir produto:', error);
          const errorMessage = error?.error?.message || 'Erro desconhecido';
          console.error(`Erro ao transferir produto ${produto.nome} (ID: ${produto.id}):`, errorMessage);
          erroOcorrido = true;
          transferenciasCompletas++;
          if (transferenciasCompletas === totalTransferencias) {
            this.processarFinalizacaoTransferencia(erroOcorrido);
          }
        },
      });
    });
  }

  processarFinalizacaoTransferencia(erroOcorrido: boolean) {
    // Sempre inativar, mesmo se houver erros na transferência
    if (this.callbackInativar) {
      this.callbackInativar();
    }
    this.fecharModalTransferencia();
    
    if (erroOcorrido) {
      this.mostrarModalAvisoSimples('Atenção', 'Alguns produtos não puderam ser transferidos, mas a entidade foi inativada. Verifique os erros no console.');
    } else {
      this.mostrarModalAvisoSimples('Sucesso', 'Produtos transferidos e entidade inativada com sucesso!');
    }
  }

  fecharModalTransferencia() {
    this.modalTransferenciaProdutos = false;
    this.produtosParaTransferir = [];
    this.entidadeParaInativar = null;
    this.tipoEntidade = '';
    this.nivelEntidade = 0;
    this.categoriasAtivasParaTransferencia = [];
    this.subcategoriasNivel1Transferencia = [];
    this.subcategoriasNivel2Transferencia = [];
    this.subcategoriasNivel3Transferencia = [];
    this.callbackInativar = null;
  }

  excluir(id: number) {
    // Buscar a categoria completa
    const categoria = this.categorias.find((c: any) => c.id === id);
    if (!categoria) {
      this.mostrarModalAvisoSimples('Erro', 'Categoria não encontrada');
      return;
    }

    // Coletar todas as subcategorias que serão excluídas
    const todasSubcategorias: any[] = [];
    if (categoria.subcategoriasNivel1) {
      categoria.subcategoriasNivel1.forEach((sub1: any) => {
        todasSubcategorias.push(sub1);
        if (sub1.subcategoriasNivel2) {
          sub1.subcategoriasNivel2.forEach((sub2: any) => {
            todasSubcategorias.push(sub2);
            if (sub2.subcategoriasNivel3) {
              sub2.subcategoriasNivel3.forEach((sub3: any) => {
                todasSubcategorias.push(sub3);
              });
            }
          });
        }
      });
    }

    // Buscar todos os produtos vinculados à categoria (inclui produtos das subcategorias)
    this.apiService.getProdutos({ categoriaId: id }).subscribe({
      next: (produtos: any[]) => {
        // Preparar modal de exclusão
        this.prepararModalExclusaoCategoria(categoria, todasSubcategorias, produtos);
      },
      error: (error: any) => {
        console.error('Erro ao buscar produtos:', error);
        // Mesmo com erro, preparar modal sem produtos
        this.prepararModalExclusaoCategoria(categoria, todasSubcategorias, []);
      },
    });
  }

  prepararModalExclusaoCategoria(categoria: any, subcategorias: any[], produtos: any[]) {
    this.categoriaParaExcluir = categoria;
    this.subcategoriasParaExcluir = subcategorias;
    this.produtosParaTransferirExclusaoCategoria = produtos.map(p => ({
      ...p,
      novaCategoriaId: null,
      novaSubcategoriaNivel1Id: null,
      novaSubcategoriaNivel2Id: null,
      novaSubcategoriaNivel3Id: null,
    }));

    // Carregar categorias ativas para transferência (se houver produtos)
    if (produtos.length > 0) {
      this.apiService.getCategoriasAtivas().subscribe({
        next: (categorias) => {
          // Filtrar a categoria atual
          this.categoriasAtivasParaTransferencia = categorias.filter((c: any) => c.id !== categoria.id);
          this.subcategoriasNivel1Transferencia = new Array(produtos.length).fill([]);
          this.subcategoriasNivel2Transferencia = new Array(produtos.length).fill([]);
          this.subcategoriasNivel3Transferencia = new Array(produtos.length).fill([]);
          this.modalExclusaoCategoria = true;
        },
        error: (error: any) => {
          console.error('Erro ao carregar categorias:', error);
          this.mostrarModalAvisoSimples('Erro', 'Erro ao carregar categorias para transferência');
        },
      });
    } else {
      this.modalExclusaoCategoria = true;
    }
  }

  confirmarExclusaoCategoria() {
    // Se houver produtos, verificar se todos têm categoria selecionada
    if (this.produtosParaTransferirExclusaoCategoria.length > 0) {
      const todosTemCategoria = this.produtosParaTransferirExclusaoCategoria.every(p => p.novaCategoriaId !== null);
      if (!todosTemCategoria) {
        this.mostrarModalAvisoSimples('Atenção', 'Por favor, selecione uma categoria ativa para todos os produtos antes de excluir.');
        return;
      }

      // Transferir produtos primeiro
      this.transferirProdutosExclusaoCategoria().then(() => {
        this.executarExclusaoCategoria();
      }).catch((error) => {
        this.mostrarModalAvisoSimples('Erro', 'Erro ao transferir produtos: ' + (error?.message || 'Erro desconhecido'));
      });
    } else {
      // Se não houver produtos, pode excluir mesmo com subcategorias
      this.executarExclusaoCategoria();
    }
  }

  transferirProdutosExclusaoCategoria(): Promise<void> {
    return new Promise((resolve, reject) => {
      if (this.produtosParaTransferirExclusaoCategoria.length === 0) {
        resolve();
        return;
      }

      const transferencias = this.produtosParaTransferirExclusaoCategoria.map(produto => {
        const data: any = {
          categoriaId: +produto.novaCategoriaId,
        };

        if (produto.novaSubcategoriaNivel1Id) {
          data.subcategoriaNivel1Id = +produto.novaSubcategoriaNivel1Id;
        }
        if (produto.novaSubcategoriaNivel2Id) {
          data.subcategoriaNivel2Id = +produto.novaSubcategoriaNivel2Id;
        }
        if (produto.novaSubcategoriaNivel3Id) {
          data.subcategoriaNivel3Id = +produto.novaSubcategoriaNivel3Id;
        }

        return this.apiService.updateProduto(produto.id, data);
      });

      forkJoin(transferencias).subscribe({
        next: () => resolve(),
        error: (error) => reject(error)
      });
    });
  }

  executarExclusaoCategoria() {
    const id = this.categoriaParaExcluir.id;

    this.apiService.deleteCategoria(id).subscribe({
      next: () => {
        this.carregarCategorias();
        this.fecharModalExclusaoCategoria();
        this.mostrarModalAvisoSimples('Sucesso', 'Categoria excluída com sucesso!');
      },
      error: (error: any) => {
        this.mostrarModalAvisoSimples('Erro', error?.error?.message || 'Erro ao excluir categoria');
      },
    });
  }

  fecharModalExclusaoCategoria() {
    this.modalExclusaoCategoria = false;
    this.categoriaParaExcluir = null;
    this.subcategoriasParaExcluir = [];
    this.produtosParaTransferirExclusaoCategoria = [];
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

  gerarSlugCategoria() {
    if (!this.slugEditadoManualmente) {
      const nome = this.categoriaForm.get('nome')?.value || '';
      const slug = this.criarSlug(nome);
      this.categoriaForm.patchValue({ slug }, { emitEvent: false });
    }
  }

  gerarSlugSubcategoria(nivel: number) {
    const nomeField = nivel === 1 ? 'subcat1Nome' : nivel === 2 ? 'subcat2Nome' : 'subcat3Nome';
    const slugField = nivel === 1 ? 'subcat1Slug' : nivel === 2 ? 'subcat2Slug' : 'subcat3Slug';
    
    let editado = false;
    if (nivel === 1) {
      editado = this.slugEditadoManualmenteSubcat1;
    } else if (nivel === 2) {
      editado = this.slugEditadoManualmenteSubcat2;
    } else if (nivel === 3) {
      editado = this.slugEditadoManualmenteSubcat3;
    }
    
    if (!editado) {
      const nome = this.categoriaForm.get(nomeField)?.value || '';
      const slug = this.criarSlug(nome);
      this.categoriaForm.patchValue({ [slugField]: slug }, { emitEvent: false });
    }
  }
}
