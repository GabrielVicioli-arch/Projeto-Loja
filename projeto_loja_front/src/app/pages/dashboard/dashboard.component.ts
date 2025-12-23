import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule, Router } from '@angular/router';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
    <div class="dashboard-header">
      <h1 class="dashboard-title">
        <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <rect x="3" y="3" width="7" height="7"/>
          <rect x="14" y="3" width="7" height="7"/>
          <rect x="14" y="14" width="7" height="7"/>
          <rect x="3" y="14" width="7" height="7"/>
        </svg>
        Dashboard
      </h1>
      <p class="dashboard-subtitle">Visão geral do seu negócio</p>
    </div>

    <div class="stats-grid">
      <div class="stat-card stat-primary">
        <div class="stat-icon">
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/>
            <line x1="3" y1="6" x2="21" y2="6"/>
            <path d="M16 10a4 4 0 0 1-8 0"/>
          </svg>
        </div>
        <div class="stat-content">
          <h3 class="stat-label">Total de Produtos</h3>
          <p class="stat-value">{{ summary?.produtos?.total || 0 }}</p>
        </div>
        <div class="stat-gradient"></div>
      </div>

      <div class="stat-card stat-success">
        <div class="stat-icon">
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <polyline points="20 6 9 17 4 12"/>
          </svg>
        </div>
        <div class="stat-content">
          <h3 class="stat-label">Produtos Ativos</h3>
          <p class="stat-value">{{ summary?.produtos?.ativos || 0 }}</p>
        </div>
        <div class="stat-gradient"></div>
      </div>

      <div class="stat-card stat-danger">
        <div class="stat-icon">
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="12" cy="12" r="10"/>
            <line x1="15" y1="9" x2="9" y2="15"/>
            <line x1="9" y1="9" x2="15" y2="15"/>
          </svg>
        </div>
        <div class="stat-content">
          <h3 class="stat-label">Produtos Inativos</h3>
          <p class="stat-value">{{ summary?.produtos?.inativos || 0 }}</p>
        </div>
        <div class="stat-gradient"></div>
      </div>

      <div class="stat-card stat-info">
        <div class="stat-icon">
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h9l2 3h7a2 2 0 0 1 2 2z"/>
          </svg>
        </div>
        <div class="stat-content">
          <h3 class="stat-label">Categorias</h3>
          <p class="stat-value">{{ summary?.categorias?.total || 0 }}</p>
        </div>
        <div class="stat-gradient"></div>
      </div>

      <div class="stat-card stat-warning">
        <div class="stat-icon">
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
            <circle cx="12" cy="10" r="3"/>
          </svg>
        </div>
        <div class="stat-content">
          <h3 class="stat-label">Lojas</h3>
          <p class="stat-value">{{ summary?.lojas?.total || 0 }}</p>
        </div>
        <div class="stat-gradient"></div>
      </div>

      <div class="stat-card stat-alert">
        <div class="stat-icon">
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/>
            <line x1="12" y1="9" x2="12" y2="13"/>
            <line x1="12" y1="17" x2="12.01" y2="17"/>
          </svg>
        </div>
        <div class="stat-content">
          <h3 class="stat-label">Sem Estoque</h3>
          <p class="stat-value">{{ summary?.produtosSemEstoque || 0 }}</p>
        </div>
        <div class="stat-gradient"></div>
      </div>

      <div class="stat-card stat-promo">
        <div class="stat-icon">
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M12 2L2 7l10 5 10-5-10-5z"/>
            <path d="M2 17l10 5 10-5"/>
            <path d="M2 12l10 5 10-5"/>
          </svg>
        </div>
        <div class="stat-content">
          <h3 class="stat-label">Em Promoção</h3>
          <p class="stat-value">{{ summary?.produtosComPrecoPromocional || 0 }}</p>
        </div>
        <div class="stat-gradient"></div>
      </div>
    </div>

    <div class="modern-card">
      <div class="card-header">
        <div class="card-header-content">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
            <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" fill="currentColor"/>
            <path d="M12 9v4M12 17h.01" stroke="white" stroke-width="2" stroke-linecap="round"/>
          </svg>
          <h2 class="card-title">Alertas</h2>
        </div>
      </div>
      <div class="card-body">
        <div *ngIf="alertas.length === 0" class="empty-state">
          <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" opacity="0.3">
            <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/>
          </svg>
          <p>Nenhum alerta no momento</p>
        </div>
        <div *ngFor="let alerta of alertas" class="alert-modern" 
             [ngClass]="{'alert-high': alerta.severidade === 'ALTA', 'alert-medium': alerta.severidade === 'MEDIA'}">
          <div class="alert-icon">
            <svg *ngIf="alerta.severidade === 'ALTA'" viewBox="0 0 24 24" fill="currentColor">
              <circle cx="12" cy="12" r="10" fill="currentColor"/>
              <path d="M12 8v4M12 16h.01" stroke="white" stroke-width="2" stroke-linecap="round"/>
            </svg>
            <svg *ngIf="alerta.severidade === 'MEDIA'" viewBox="0 0 24 24" fill="currentColor">
              <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" fill="currentColor"/>
              <path d="M12 9v4M12 17h.01" stroke="white" stroke-width="2" stroke-linecap="round"/>
            </svg>
          </div>
          <div class="alert-content">
            <strong class="alert-type">{{ alerta.tipo }}</strong>
            <span class="alert-message">{{ alerta.mensagem }}</span>
          </div>
        </div>
      </div>
    </div>

    <div class="modern-card">
      <div class="card-header">
        <div class="card-header-content">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
          </svg>
          <h2 class="card-title">Últimas Ações</h2>
        </div>
        <a routerLink="/acoes" class="card-link">
          Ver todas
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="5" y1="12" x2="19" y2="12"/>
            <polyline points="12 5 19 12 12 19"/>
          </svg>
        </a>
      </div>
      <div class="card-body">
        <div class="table-wrapper">
          <table class="table-modern">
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
              <tr *ngFor="let log of ultimasAcoes" class="table-row">
                <td>{{ log.entidade }}</td>
                <td>{{ log.entidadeId }}</td>
                <td>
                  <span class="badge-modern badge-primary">{{ log.acao }}</span>
                </td>
                <td>{{ log.usuario }}</td>
                <td>{{ log.createdAt | date:'dd/MM/yyyy HH:mm' }}</td>
              </tr>
              <tr *ngIf="ultimasAcoes.length === 0" class="table-row-empty">
                <td colspan="5">
                  <div class="empty-state">
                    <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" opacity="0.3">
                      <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
                    </svg>
                    <p>Nenhuma ação registrada</p>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .dashboard-header {
      margin-bottom: 32px;
    }

    .dashboard-title {
      font-size: 36px;
      font-weight: 700;
      margin: 0 0 8px 0;
      display: flex;
      align-items: center;
      gap: 16px;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
    }

    .dashboard-title svg {
      color: #667eea;
      -webkit-text-fill-color: #667eea;
    }

    .dashboard-subtitle {
      font-size: 16px;
      color: #718096;
      margin: 0;
    }

    .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
      gap: 24px;
      margin-bottom: 32px;
    }

    .stat-card {
      position: relative;
      background: white;
      border-radius: 20px;
      padding: 28px;
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
      transition: all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
      overflow: hidden;
      border: 1px solid rgba(0, 0, 0, 0.05);
    }

    .stat-card:hover {
      transform: translateY(-8px) scale(1.02);
      box-shadow: 0 12px 40px rgba(0, 0, 0, 0.15);
    }

    .stat-gradient {
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      height: 4px;
      transition: height 0.3s ease;
    }

    .stat-card:hover .stat-gradient {
      height: 100%;
      opacity: 0.05;
    }

    .stat-primary .stat-gradient {
      background: linear-gradient(90deg, #667eea 0%, #764ba2 100%);
    }

    .stat-success .stat-gradient {
      background: linear-gradient(90deg, #11998e 0%, #38ef7d 100%);
    }

    .stat-danger .stat-gradient {
      background: linear-gradient(90deg, #eb3349 0%, #f45c43 100%);
    }

    .stat-info .stat-gradient {
      background: linear-gradient(90deg, #4facfe 0%, #00f2fe 100%);
    }

    .stat-warning .stat-gradient {
      background: linear-gradient(90deg, #f093fb 0%, #f5576c 100%);
    }

    .stat-alert .stat-gradient {
      background: linear-gradient(90deg, #fa709a 0%, #fee140 100%);
    }

    .stat-promo .stat-gradient {
      background: linear-gradient(90deg, #a8edea 0%, #fed6e3 100%);
    }

    .stat-icon {
      width: 56px;
      height: 56px;
      border-radius: 14px;
      display: flex;
      align-items: center;
      justify-content: center;
      margin-bottom: 16px;
      transition: all 0.3s ease;
    }

    .stat-primary .stat-icon {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
    }

    .stat-success .stat-icon {
      background: linear-gradient(135deg, #11998e 0%, #38ef7d 100%);
      color: white;
    }

    .stat-danger .stat-icon {
      background: linear-gradient(135deg, #eb3349 0%, #f45c43 100%);
      color: white;
    }

    .stat-info .stat-icon {
      background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
      color: white;
    }

    .stat-warning .stat-icon {
      background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
      color: white;
    }

    .stat-alert .stat-icon {
      background: linear-gradient(135deg, #fa709a 0%, #fee140 100%);
      color: white;
    }

    .stat-promo .stat-icon {
      background: linear-gradient(135deg, #a8edea 0%, #fed6e3 100%);
      color: #2d3748;
    }

    .stat-card:hover .stat-icon {
      transform: scale(1.1) rotate(5deg);
    }

    .stat-label {
      font-size: 14px;
      font-weight: 600;
      color: #718096;
      margin: 0 0 8px 0;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .stat-value {
      font-size: 36px;
      font-weight: 700;
      margin: 0;
      background: linear-gradient(135deg, #2d3748 0%, #4a5568 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
    }

    .stat-primary .stat-value {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
    }

    .stat-success .stat-value {
      background: linear-gradient(135deg, #11998e 0%, #38ef7d 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
    }

    .stat-danger .stat-value {
      background: linear-gradient(135deg, #eb3349 0%, #f45c43 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
    }

    .stat-info .stat-value {
      background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
    }

    .stat-warning .stat-value {
      background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
    }

    .stat-alert .stat-value {
      background: linear-gradient(135deg, #fa709a 0%, #fee140 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
    }

    .stat-promo .stat-value {
      background: linear-gradient(135deg, #a8edea 0%, #fed6e3 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
    }

    .modern-card {
      background: white;
      border-radius: 20px;
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
      margin-bottom: 32px;
      border: 1px solid rgba(0, 0, 0, 0.05);
      overflow: hidden;
      transition: all 0.3s ease;
    }

    .modern-card:hover {
      box-shadow: 0 8px 30px rgba(0, 0, 0, 0.12);
    }

    .card-header {
      padding: 24px 28px;
      background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
      border-bottom: 1px solid #e9ecef;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .card-header-content {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .card-header-content {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .card-header-content svg {
      color: #667eea;
      width: 24px;
      height: 24px;
      flex-shrink: 0;
      display: block;
      overflow: visible;
    }

    .card-title {
      font-size: 20px;
      font-weight: 700;
      margin: 0;
      color: #1a202c;
    }

    .card-link {
      display: flex;
      align-items: center;
      gap: 6px;
      color: #667eea;
      text-decoration: none;
      font-weight: 600;
      font-size: 14px;
      transition: all 0.3s ease;
      padding: 8px 16px;
      border-radius: 8px;
    }

    .card-link:hover {
      background: rgba(102, 126, 234, 0.1);
      transform: translateX(4px);
    }

    .card-body {
      padding: 28px;
    }

    .empty-state {
      text-align: center;
      padding: 60px 20px;
      color: #a0aec0;
    }

    .empty-state svg {
      margin-bottom: 16px;
    }

    .empty-state p {
      font-size: 16px;
      margin: 0;
    }

    .alert-modern {
      display: flex;
      align-items: flex-start;
      gap: 16px;
      padding: 20px;
      border-radius: 12px;
      margin-bottom: 16px;
      transition: all 0.3s ease;
      border-left: 4px solid;
    }

    .alert-modern:hover {
      transform: translateX(4px);
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
    }

    .alert-high {
      background: linear-gradient(135deg, #fee 0%, #fdd 100%);
      border-left-color: #e53e3e;
      color: #c53030;
    }

    .alert-medium {
      background: linear-gradient(135deg, #fff3cd 0%, #ffeaa7 100%);
      border-left-color: #d69e2e;
      color: #975a16;
    }

    .alert-icon {
      flex-shrink: 0;
      width: 28px;
      height: 28px;
      min-width: 28px;
      min-height: 28px;
      display: flex;
      align-items: center;
      justify-content: center;
      margin-top: 2px;
    }

    .alert-icon svg {
      width: 100%;
      height: 100%;
      overflow: visible;
      display: block;
    }

    .alert-high .alert-icon {
      color: #e53e3e;
    }

    .alert-medium .alert-icon {
      color: #d69e2e;
    }

    .alert-content {
      flex: 1;
    }

    .alert-type {
      display: block;
      font-size: 14px;
      font-weight: 700;
      margin-bottom: 4px;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .alert-message {
      display: block;
      font-size: 14px;
      line-height: 1.5;
    }

    .search-form-modern {
      margin-bottom: 24px;
    }

    .search-input-wrapper {
      display: flex;
      align-items: center;
      background: #f7fafc;
      border: 2px solid #e2e8f0;
      border-radius: 12px;
      padding: 4px;
      transition: all 0.3s ease;
    }

    .search-input-wrapper:focus-within {
      border-color: #667eea;
      background: white;
      box-shadow: 0 0 0 4px rgba(102, 126, 234, 0.1);
    }

    .search-icon-input {
      margin-left: 12px;
      color: #a0aec0;
      flex-shrink: 0;
    }

    .search-input-modern {
      flex: 1;
      padding: 12px 16px;
      border: none;
      background: transparent;
      font-size: 15px;
      color: #1a202c;
      outline: none;
    }

    .search-input-modern::placeholder {
      color: #a0aec0;
    }

    .btn-search-modern {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 12px 24px;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      border: none;
      border-radius: 10px;
      font-weight: 600;
      font-size: 14px;
      cursor: pointer;
      transition: all 0.3s ease;
      box-shadow: 0 4px 12px rgba(102, 126, 234, 0.3);
    }

    .btn-search-modern:hover {
      transform: translateY(-2px);
      box-shadow: 0 6px 20px rgba(102, 126, 234, 0.4);
    }

    .btn-search-modern:active {
      transform: translateY(0);
    }

    .search-results-section {
      margin-top: 32px;
    }

    .search-results-section:first-child {
      margin-top: 0;
    }

    .results-title {
      display: flex;
      align-items: center;
      gap: 10px;
      font-size: 18px;
      font-weight: 700;
      color: #2d3748;
      margin-bottom: 16px;
    }

    .results-title svg {
      color: #667eea;
    }

    .table-wrapper {
      overflow-x: auto;
      border-radius: 12px;
      border: 1px solid #e2e8f0;
    }

    .table-modern {
      width: 100%;
      border-collapse: collapse;
      background: white;
    }

    .table-modern thead {
      background: #e9ecef;
    }

    .table-modern th {
      padding: 16px;
      text-align: left;
      font-weight: 700;
      font-size: 13px;
      color: #2d3748;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      border-bottom: 2px solid #dee2e6;
    }

    .table-modern td {
      padding: 16px;
      border-bottom: 1px solid #f1f3f5;
      color: #2d3748;
    }

    .table-row {
      transition: all 0.2s ease;
    }

    .table-row:hover {
      background: #f0f7ff;
    }

    .table-row-clickable {
      cursor: pointer;
      transition: all 0.2s ease;
    }

    .table-row-clickable:hover {
      background: #f0f7ff;
      transform: translateX(4px);
      box-shadow: -4px 0 0 0 #667eea;
    }

    .table-row-empty td {
      padding: 60px 20px;
      text-align: center;
    }

    .badge-modern {
      display: inline-block;
      padding: 6px 12px;
      border-radius: 12px;
      font-size: 12px;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.3px;
    }

    .badge-success {
      background: linear-gradient(135deg, #d4edda 0%, #c3e6cb 100%);
      color: #155724;
      box-shadow: 0 2px 4px rgba(21, 87, 36, 0.1);
    }

    .badge-danger {
      background: linear-gradient(135deg, #f8d7da 0%, #f5c6cb 100%);
      color: #721c24;
      box-shadow: 0 2px 4px rgba(114, 28, 36, 0.1);
    }

    .badge-primary {
      background: linear-gradient(135deg, #cfe2ff 0%, #b6d4fe 100%);
      color: #084298;
      box-shadow: 0 2px 4px rgba(8, 66, 152, 0.1);
    }

    .no-results-container {
      text-align: center;
      padding: 60px 20px;
      background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
      border-radius: 16px;
      border: 2px dashed #cbd5e0;
    }

    .no-results-icon {
      font-size: 64px;
      margin-bottom: 16px;
      opacity: 0.5;
      animation: pulse 2s infinite;
    }

    @keyframes pulse {
      0%, 100% { transform: scale(1); opacity: 0.5; }
      50% { transform: scale(1.1); opacity: 0.7; }
    }

    .no-results-title {
      font-size: 20px;
      font-weight: 700;
      color: #495057;
      margin-bottom: 12px;
    }

    .no-results-message {
      font-size: 14px;
      color: #6c757d;
      line-height: 1.6;
    }

    @media (max-width: 768px) {
      .stats-grid {
        grid-template-columns: 1fr;
      }

      .dashboard-title {
        font-size: 28px;
      }
    }
  `],
})
export class DashboardComponent implements OnInit {
  summary: any;
  alertas: any[] = [];
  logs: any[] = [];
  ultimasAcoes: any[] = [];
  searchTerm: string = '';
  searchResults: any;

  constructor(
    private apiService: ApiService,
    private router: Router,
  ) {}

  ngOnInit() {
    this.carregarDados();
  }

  carregarDados() {
    this.apiService.getDashboardSummary().subscribe({
      next: (data) => {
        this.summary = data;
      },
      error: (error) => {
        console.error('Erro ao carregar resumo:', error);
      },
    });

    this.apiService.getDashboardAlerts().subscribe({
      next: (data) => {
        this.alertas = data;
      },
      error: (error) => {
        console.error('Erro ao carregar alertas:', error);
      },
    });

    this.apiService.getDashboardLogs().subscribe({
      next: (data) => {
        this.logs = data;
        this.ultimasAcoes = data.slice(0, 5);
      },
      error: (error) => {
        console.error('Erro ao carregar logs:', error);
      },
    });
  }

  buscar() {
    // Busca a partir da primeira letra
    if (this.searchTerm && this.searchTerm.trim().length >= 1) {
      this.apiService.searchDashboard(this.searchTerm.trim()).subscribe({
        next: (data) => {
          this.searchResults = data;
        },
        error: (error) => {
          console.error('Erro na busca:', error);
          this.searchResults = null;
        },
      });
    } else {
      this.searchResults = null;
    }
  }

  temResultados(): boolean {
    if (!this.searchResults) return false;
    const temProdutos = this.searchResults.produtos && this.searchResults.produtos.length > 0;
    const temCategorias = this.searchResults.categorias && this.searchResults.categorias.length > 0;
    const temLojas = this.searchResults.lojas && this.searchResults.lojas.length > 0;
    return temProdutos || temCategorias || temLojas;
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

  navegarParaProduto(produto: any) {
    // Para produtos: usar apenas o id na URL
    this.router.navigate(['/produtos', produto.id]);
  }

  navegarParaCategoria(categoria: any) {
    // Para categorias: usar apenas o nome na URL
    const nomeSlug = this.criarSlug(categoria.nome);
    this.router.navigate(['/categorias', nomeSlug], { 
      queryParams: { 
        id: categoria.id
      } 
    });
  }

  navegarParaLoja(loja: any) {
    // Para lojas: usar apenas o nome na URL
    const nomeSlug = this.criarSlug(loja.nome);
    this.router.navigate(['/lojas', nomeSlug], { 
      queryParams: { 
        id: loja.id
      } 
    });
  }
}

