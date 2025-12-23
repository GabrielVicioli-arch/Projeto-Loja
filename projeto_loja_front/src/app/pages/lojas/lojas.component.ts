import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-lojas',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  template: `
    <div class="page-header">
      <h1>Lojas</h1>
      <button *ngIf="!filtrarPorUrl && !mostrarFormulario" 
              class="btn btn-primary" 
              (click)="abrirFormulario()">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <line x1="12" y1="5" x2="12" y2="19"/>
          <line x1="5" y1="12" x2="19" y2="12"/>
        </svg>
        Nova Loja
      </button>
    </div>

    <div class="card" *ngIf="!filtrarPorUrl && mostrarFormulario">
      <div class="card-header-form">
        <h2>{{ editingId ? 'Editar' : 'Nova' }} Loja</h2>
        <button class="btn-close-form" (click)="fecharFormulario()" title="Fechar">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="18" y1="6" x2="6" y2="18"/>
            <line x1="6" y1="6" x2="18" y2="18"/>
          </svg>
        </button>
      </div>
      <form [formGroup]="lojaForm" (ngSubmit)="salvar()">
        <div class="form-group">
          <label>Nome *</label>
          <input type="text" formControlName="nome" class="form-control">
        </div>

        <div class="form-group">
          <label>Tipo *</label>
          <select formControlName="tipo" class="form-control">
            <option value="">Selecione</option>
            <option value="FISICA">Física</option>
            <option value="ONLINE">Online</option>
          </select>
        </div>

        <div class="form-group" *ngIf="lojaForm.get('tipo')?.value !== 'ONLINE'">
          <label>Endereço</label>
          <input type="text" formControlName="endereco" class="form-control">
        </div>

        <div class="form-group">
          <label>Horário de Funcionamento</label>
          <input type="text" formControlName="horarioFuncionamento" class="form-control"
                 placeholder="Ex: Segunda a Sexta, 9h às 18h">
        </div>

        <div class="form-group">
          <label>
            <input type="checkbox" formControlName="status">
            Ativa
          </label>
        </div>

        <button type="submit" class="btn btn-primary" [disabled]="lojaForm.invalid">
          Salvar
        </button>
        <button type="button" class="btn btn-secondary" (click)="cancelar()" *ngIf="editingId">
          Cancelar
        </button>
      </form>
    </div>

    <div class="card">
      <h2>Lista de Lojas</h2>
      <table class="table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Nome</th>
            <th>Tipo</th>
            <th>Endereço</th>
            <th>Horário</th>
            <th>Status</th>
            <th>Ações</th>
          </tr>
        </thead>
        <tbody>
          <tr *ngFor="let loja of lojasFiltradas">
            <td>{{ loja.id }}</td>
            <td>{{ loja.nome }}</td>
            <td>
              <span class="badge badge-primary">{{ loja.tipo }}</span>
            </td>
            <td>{{ loja.endereco || '-' }}</td>
            <td>{{ loja.horarioFuncionamento || '-' }}</td>
            <td>
              <span class="badge" [ngClass]="loja.status ? 'badge-success' : 'badge-danger'">
                {{ loja.status ? 'Ativa' : 'Inativa' }}
              </span>
            </td>
            <td>
              <button class="btn btn-primary" (click)="editar(loja)" style="padding: 5px 10px; font-size: 12px;">
                Editar
              </button>
              <button class="btn" 
                      [ngClass]="loja.status ? 'btn-danger' : 'btn-success'"
                      (click)="toggleStatus(loja)" 
                      style="padding: 5px 10px; font-size: 12px;">
                {{ loja.status ? 'Inativar' : 'Ativar' }}
              </button>
              <button class="btn btn-danger" (click)="excluir(loja.id)" style="padding: 5px 10px; font-size: 12px;">
                Excluir
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Modal de Desativar Loja -->
    <div *ngIf="modalDesativarLojaAberto" class="modal-overlay" (click)="fecharModalDesativarLoja()">
      <div class="modal-content" (click)="$event.stopPropagation()">
        <div class="modal-header">
          <h3>Desativar Loja: {{ lojaParaDesativar?.nome }}</h3>
          <button class="modal-close" (click)="fecharModalDesativarLoja()">&times;</button>
        </div>
        <div class="modal-body">
          <div *ngIf="produtosVinculados.length > 0">
            <p style="color: #dc3545; font-weight: bold; margin-bottom: 15px;">
              Esta loja está vinculada a {{ produtosVinculados.length }} produto(s):
            </p>
            <ul style="max-height: 200px; overflow-y: auto; margin-bottom: 20px;">
              <li *ngFor="let produto of produtosVinculados" style="padding: 5px 0;">
                {{ produto.nome }} (SKU: {{ produto.sku }})
              </li>
            </ul>

            <div class="form-group">
              <label>
                <input type="radio" name="acao" [value]="false" [(ngModel)]="apenasDesativar" [ngModelOptions]="{standalone: true}">
                Transferir produtos para outra loja
              </label>
            </div>
            <div *ngIf="!apenasDesativar" class="form-group" style="margin-left: 25px; margin-top: 10px;">
              <label>Selecione a loja de destino:</label>
              <select class="form-control" [(ngModel)]="lojaDestinoId" [ngModelOptions]="{standalone: true}">
                <option [value]="null">Selecione uma loja</option>
                <option *ngFor="let loja of lojasAtivas" [value]="loja.id">
                  {{ loja.nome }} ({{ loja.tipo }})
                </option>
              </select>
            </div>

            <div class="form-group">
              <label>
                <input type="radio" name="acao" [value]="true" [(ngModel)]="apenasDesativar" [ngModelOptions]="{standalone: true}">
                Apenas desativar a loja (produtos continuarão ativos)
              </label>
            </div>
          </div>

          <div *ngIf="produtosVinculados.length === 0">
            <p>Nenhum produto vinculado a esta loja.</p>
          </div>
        </div>
        <div class="modal-footer">
          <button class="btn btn-secondary" (click)="fecharModalDesativarLoja()">Cancelar</button>
          <button class="btn btn-danger" 
                  (click)="confirmarDesativarLoja()"
                  [disabled]="!apenasDesativar && (!lojaDestinoId || lojaDestinoId === null)">
            Confirmar Desativação
          </button>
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

    .modal-overlay {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: rgba(0, 0, 0, 0.7);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 1000;
      padding: 20px;
    }

    .modal-content {
      background: white;
      border-radius: 8px;
      max-width: 600px;
      width: 100%;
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
    }

    .modal-footer {
      padding: 20px;
      border-top: 1px solid #ddd;
      display: flex;
      justify-content: flex-end;
      gap: 10px;
    }
  `],
})
export class LojasComponent implements OnInit {
  lojas: any[] = [];
  lojasFiltradas: any[] = [];
  filtrarPorUrl: boolean = false;
  mostrarFormulario: boolean = false;
  lojaForm: FormGroup;
  editingId: number | null = null;

  constructor(
    private apiService: ApiService,
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
  ) {
    this.lojaForm = this.fb.group({
      nome: ['', Validators.required],
      tipo: ['', Validators.required],
      endereco: [''],
      horarioFuncionamento: [''],
      status: [true],
    });

    // Limpar endereço quando o tipo for alterado para "ONLINE"
    this.lojaForm.get('tipo')?.valueChanges.subscribe(tipo => {
      if (tipo === 'ONLINE') {
        this.lojaForm.patchValue({ endereco: '' }, { emitEvent: false });
      }
    });
  }

  ngOnInit() {
    this.carregarLojas();
    
    // Verificar se há parâmetros na URL (vindo da busca do Dashboard)
    this.route.params.subscribe(params => {
      if (params['slug']) {
        const id = this.route.snapshot.queryParams['id'];
        if (id) {
          // Filtrar para mostrar apenas esta loja
          this.filtrarPorUrl = true;
          this.apiService.getLoja(+id).subscribe({
            next: (loja) => {
              this.lojasFiltradas = [loja];
              this.editingId = null;
              this.cancelar();
            },
            error: (error) => {
              console.error('Erro ao buscar loja por id:', error);
            },
          });
        }
      } else {
        this.filtrarPorUrl = false;
        if (this.lojas.length > 0) {
          this.lojasFiltradas = this.lojas;
        }
      }
    });
  }

  carregarLojas() {
    this.apiService.getLojas().subscribe((data) => {
      this.lojas = data;
      // Se não estiver filtrando por URL, mostrar todas as lojas
      if (!this.filtrarPorUrl) {
        this.lojasFiltradas = this.lojas;
      } else if (this.lojasFiltradas.length > 0) {
        // Se estiver filtrando, manter apenas a loja filtrada
        const lojaId = this.lojasFiltradas[0].id;
        this.lojasFiltradas = this.lojas.filter((l: any) => l.id === lojaId);
      }
    });
  }

  salvar() {
    if (this.lojaForm.valid) {
      const data = this.lojaForm.value;
      if (!data.endereco) {
        delete data.endereco;
      }
      if (!data.horarioFuncionamento) {
        delete data.horarioFuncionamento;
      }

      if (this.editingId) {
        this.apiService.updateLoja(this.editingId, data).subscribe(() => {
          this.carregarLojas();
          this.fecharFormulario();
        });
      } else {
        this.apiService.createLoja(data).subscribe(() => {
          this.carregarLojas();
          this.fecharFormulario();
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

  editar(loja: any) {
    this.mostrarFormulario = true;
    this.editingId = loja.id;
    this.lojaForm.patchValue({
      nome: loja.nome,
      tipo: loja.tipo,
      endereco: loja.endereco || '',
      horarioFuncionamento: loja.horarioFuncionamento || '',
      status: loja.status,
    });
  }

  cancelar() {
    this.editingId = null;
    this.lojaForm.reset({ status: true });
  }

  // Propriedades para modal de desativação
  modalDesativarLojaAberto = false;
  lojaParaDesativar: any = null;
  produtosVinculados: any[] = [];
  lojasAtivas: any[] = [];
  lojaDestinoId: number | null = null;
  apenasDesativar = false;
  
  // Modal de aviso simples (substitui alert)
  mostrarModalAviso: boolean = false;
  tituloModalAviso: string = '';
  mensagemModalAviso: string = '';

  toggleStatus(loja: any) {
    if (loja.status) {
      // Buscar produtos vinculados antes de desativar
      this.apiService.getProdutosVinculadosLoja(loja.id).subscribe({
        next: (produtos) => {
          this.produtosVinculados = produtos;
          this.lojaParaDesativar = loja;
          
          // Buscar lojas ativas para transferência
          this.apiService.getLojasAtivas().subscribe({
            next: (lojas) => {
              this.lojasAtivas = lojas.filter((l: any) => l.id !== loja.id);
              this.modalDesativarLojaAberto = true;
            },
            error: (error) => {
              console.error('Erro ao carregar lojas:', error);
              this.lojasAtivas = [];
              this.modalDesativarLojaAberto = true;
            },
          });
        },
        error: (error) => {
          console.error('Erro ao buscar produtos vinculados:', error);
          // Se der erro, apenas desativar
          this.produtosVinculados = [];
          this.lojaParaDesativar = loja;
          this.lojasAtivas = [];
          this.modalDesativarLojaAberto = true;
        },
      });
    } else {
      this.apiService.updateLoja(loja.id, { status: true }).subscribe(() => {
        this.carregarLojas();
      });
    }
  }

  confirmarDesativarLoja() {
    if (!this.lojaParaDesativar) return;

    const transferirParaLojaId = this.apenasDesativar ? undefined : (this.lojaDestinoId || undefined);

    this.apiService.inativarLoja(this.lojaParaDesativar.id, transferirParaLojaId).subscribe({
      next: () => {
        this.fecharModalDesativarLoja();
        this.carregarLojas();
        this.mostrarModalAvisoSimples('Sucesso', 'Loja desativada com sucesso!');
      },
      error: (error) => {
        console.error('Erro ao desativar loja:', error);
        this.mostrarModalAvisoSimples('Erro', 'Erro ao desativar loja: ' + (error?.error?.message || 'Erro desconhecido'));
      },
    });
  }

  fecharModalDesativarLoja() {
    this.modalDesativarLojaAberto = false;
    this.lojaParaDesativar = null;
    this.produtosVinculados = [];
    this.lojasAtivas = [];
    this.lojaDestinoId = null;
    this.apenasDesativar = false;
  }

  excluir(id: number) {
    if (confirm('Tem certeza que deseja excluir esta loja? Todos os estoques relacionados serão removidos.')) {
      this.apiService.deleteLoja(id).subscribe(() => {
        this.carregarLojas();
      });
    }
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


