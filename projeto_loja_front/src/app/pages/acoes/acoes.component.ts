import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-acoes',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  template: `
    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
      <h1 style="margin: 0;">Histórico de Ações</h1>
      <button routerLink="/dashboard" class="btn btn-secondary" style="display: flex; align-items: center; gap: 8px;">
        ← Voltar ao Dashboard
      </button>
    </div>

    <div class="card">
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; flex-wrap: wrap; gap: 15px;">
        <h2 style="margin: 0;">Todas as Ações</h2>
        <div style="display: flex; align-items: center; gap: 15px; flex-wrap: wrap;">
          <div style="display: flex; align-items: center; gap: 8px;">
            <label for="limiteSelect" style="font-weight: 500; color: #495057;">Exibir:</label>
            <select 
              id="limiteSelect"
              [(ngModel)]="limiteSelecionado" 
              (ngModelChange)="aplicarFiltro()"
              class="form-control" 
              style="width: auto; min-width: 120px;">
              <option value="10">10 ações</option>
              <option value="20">20 ações</option>
              <option value="50">50 ações</option>
              <option value="100">100 ações</option>
              <option value="todas" selected>Todas</option>
            </select>
          </div>
          <div style="color: #6c757d; font-size: 14px;">
            <strong>{{ acoesExibidas.length }}</strong> de <strong>{{ acoesCompletas.length }}</strong> ações exibidas
          </div>
        </div>
      </div>
      <div *ngIf="carregando" style="text-align: center; padding: 20px; color: #6c757d;">
        Carregando...
      </div>
      <div *ngIf="!carregando && acoesCompletas.length === 0" style="text-align: center; padding: 20px; color: #6c757d;">
        Nenhuma ação registrada
      </div>
      <table class="table" *ngIf="!carregando && acoesExibidas.length > 0">
        <thead>
          <tr>
            <th>Entidade</th>
            <th>ID</th>
            <th>Ação</th>
            <th>Usuário</th>
            <th>Data</th>
          </tr>
        </thead>
        <tbody>
          <tr *ngFor="let acao of acoesExibidas">
            <td>{{ acao.entidade }}</td>
            <td>{{ acao.entidadeId }}</td>
            <td>
              <span class="badge badge-primary">{{ acao.acao }}</span>
            </td>
            <td>{{ acao.usuario }}</td>
            <td>{{ acao.createdAt | date:'dd/MM/yyyy HH:mm:ss' }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  `,
  styles: [],
})
export class AcoesComponent implements OnInit {
  acoesCompletas: any[] = [];
  acoesExibidas: any[] = [];
  carregando: boolean = true;
  limiteSelecionado: string = 'todas';

  constructor(private apiService: ApiService) {}

  ngOnInit() {
    this.carregarAcoes();
  }

  carregarAcoes() {
    this.carregando = true;
    this.apiService.getDashboardLogs().subscribe({
      next: (data) => {
        this.acoesCompletas = data;
        this.aplicarFiltro();
        this.carregando = false;
      },
      error: (error) => {
        console.error('Erro ao carregar ações:', error);
        this.carregando = false;
      },
    });
  }

  aplicarFiltro() {
    if (this.limiteSelecionado === 'todas') {
      this.acoesExibidas = this.acoesCompletas;
    } else {
      const limite = parseInt(this.limiteSelecionado, 10);
      this.acoesExibidas = this.acoesCompletas.slice(0, limite);
    }
  }
}

