import { Component, HostListener, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule, Router, NavigationEnd } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { ApiService } from '../../services/api.service';
import { Subject, of } from 'rxjs';
import { filter, debounceTime, distinctUntilChanged, switchMap } from 'rxjs/operators';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  template: `
    <aside class="sidebar">
      <div class="sidebar-content">
        <div class="sidebar-brand">
          <a routerLink="/dashboard" class="brand-link">
            <div class="brand-icon">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M12 2L2 7L12 12L22 7L12 2Z"/>
                <path d="M2 17L12 22L22 17"/>
                <path d="M2 12L12 17L22 12"/>
              </svg>
            </div>
            <span class="brand-text">CMS Loja</span>
          </a>
        </div>

        <nav class="sidebar-nav">
          <a routerLink="/dashboard" routerLinkActive="active" class="nav-link">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <rect x="3" y="3" width="7" height="7"/>
              <rect x="14" y="3" width="7" height="7"/>
              <rect x="14" y="14" width="7" height="7"/>
              <rect x="3" y="14" width="7" height="7"/>
            </svg>
            <span>Dashboard</span>
          </a>
          <a routerLink="/produtos" routerLinkActive="active" class="nav-link">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/>
              <line x1="3" y1="6" x2="21" y2="6"/>
              <path d="M16 10a4 4 0 0 1-8 0"/>
            </svg>
            <span>Produtos</span>
          </a>
          <a routerLink="/categorias" routerLinkActive="active" class="nav-link">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h9l2 3h7a2 2 0 0 1 2 2z"/>
            </svg>
            <span>Categorias</span>
          </a>
          <a routerLink="/lojas" routerLinkActive="active" class="nav-link">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
              <circle cx="12" cy="10" r="3"/>
            </svg>
            <span>Lojas</span>
          </a>
          <a routerLink="/vitrine" routerLinkActive="active" class="nav-link">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
              <line x1="9" y1="3" x2="9" y2="21"/>
              <line x1="15" y1="3" x2="15" y2="21"/>
              <line x1="3" y1="9" x2="21" y2="9"/>
              <line x1="3" y1="15" x2="21" y2="15"/>
            </svg>
            <span>Vitrine</span>
          </a>
        </nav>

        <div class="sidebar-footer">
          <div class="user-info">
            <div class="user-avatar">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                <circle cx="12" cy="7" r="4"/>
              </svg>
            </div>
            <span class="user-name">{{ user?.nome || 'Admin' }}</span>
          </div>
          <button class="btn-logout" (click)="logout()" title="Sair">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
              <polyline points="16 17 21 12 16 7"/>
              <line x1="21" y1="12" x2="9" y2="12"/>
            </svg>
          </button>
        </div>
      </div>
    </aside>

    <!-- Filtro de Busca no Topo -->
    <div class="search-topbar">
      <div class="search-container-top">
        <div class="search-wrapper-top">
          <svg class="search-icon-top" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="11" cy="11" r="8"/>
            <path d="m21 21-4.35-4.35"/>
          </svg>
          <input type="text" 
                 [(ngModel)]="searchTerm" 
                 (keyup.enter)="buscar()"
                 (input)="onSearchInput()"
                 [placeholder]="getPlaceholder()"
                 class="search-input-top">
          <button class="search-btn-top" (click)="buscar()" title="Buscar">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="11" cy="11" r="8"/>
              <path d="m21 21-4.35-4.35"/>
            </svg>
          </button>
        </div>
        
        <!-- Dropdown de Resultados -->
        <div *ngIf="searchResults" class="search-results-dropdown-top">
              
              <!-- Mensagem quando não há resultados -->
              <div *ngIf="!temResultados()" class="no-results-message">
                <div class="no-results-icon">🔍</div>
                <div class="no-results-text">{{ getMensagemSemResultados() }}</div>
              </div>
              
              <!-- Produtos -->
              <div *ngIf="searchResults.produtos?.length > 0" class="results-section">
                <div class="results-header">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/>
                  </svg>
                  <span>Produtos ({{ searchResults.produtos.length }})</span>
                </div>
                <div *ngFor="let produto of searchResults.produtos" 
                     class="result-item"
                     (click)="navegarParaProduto(produto)">
                  <div class="result-item-name">{{ produto.nome }}</div>
                  <div class="result-item-meta">
                    <span class="meta-text">SKU: {{ produto.sku }}</span>
                    <span class="badge" [ngClass]="produto.status ? 'badge-success' : 'badge-danger'">
                      {{ produto.status ? 'Ativo' : 'Inativo' }}
                    </span>
                  </div>
                </div>
              </div>
              
              <!-- Categorias -->
              <div *ngIf="searchResults.categorias?.length > 0" class="results-section">
                <div class="results-header">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h9l2 3h7a2 2 0 0 1 2 2z"/>
                  </svg>
                  <span>Categorias ({{ searchResults.categorias.length }})</span>
                </div>
                <div *ngFor="let categoria of searchResults.categorias"
                     class="result-item"
                     (click)="navegarParaCategoria(categoria)">
                  <div class="result-item-name">{{ categoria.nome }}</div>
                  <div class="result-item-meta">
                    <span class="badge" [ngClass]="categoria.status ? 'badge-success' : 'badge-danger'">
                      {{ categoria.status ? 'Ativa' : 'Inativa' }}
                    </span>
                  </div>
                </div>
              </div>
              
              <!-- Lojas -->
              <div *ngIf="searchResults.lojas?.length > 0" class="results-section">
                <div class="results-header">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
                  </svg>
                  <span>Lojas ({{ searchResults.lojas.length }})</span>
                </div>
                <div *ngFor="let loja of searchResults.lojas"
                     class="result-item"
                     (click)="navegarParaLoja(loja)">
                  <div class="result-item-name">{{ loja.nome }}</div>
                  <div class="result-item-meta">
                    <span class="meta-text">{{ loja.tipo }}</span>
                    <span class="badge" [ngClass]="loja.status ? 'badge-success' : 'badge-danger'">
                      {{ loja.status ? 'Ativa' : 'Inativa' }}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
    <style>
      /* Sidebar */
      .sidebar {
        position: fixed;
        left: 0;
        top: 0;
        bottom: 0;
        width: 280px;
        background: linear-gradient(180deg, #1e3c72 0%, #2a5298 50%, #667eea 100%);
        color: white;
        z-index: 1000;
        box-shadow: 4px 0 20px rgba(0, 0, 0, 0.15);
        display: flex;
        flex-direction: column;
        overflow-y: auto;
      }

      .sidebar::-webkit-scrollbar {
        width: 6px;
      }

      .sidebar::-webkit-scrollbar-track {
        background: rgba(255, 255, 255, 0.1);
      }

      .sidebar::-webkit-scrollbar-thumb {
        background: rgba(255, 255, 255, 0.3);
        border-radius: 3px;
      }

      .sidebar::-webkit-scrollbar-thumb:hover {
        background: rgba(255, 255, 255, 0.5);
      }

      .sidebar-content {
        display: flex;
        flex-direction: column;
        height: 100%;
        padding: 24px 0;
      }

      .sidebar-brand {
        padding: 0 24px 32px 24px;
        border-bottom: 1px solid rgba(255, 255, 255, 0.1);
        margin-bottom: 24px;
      }

      .brand-link {
        display: flex;
        align-items: center;
        gap: 12px;
        color: white;
        text-decoration: none;
        font-size: 20px;
        font-weight: 700;
        transition: transform 0.3s ease;
      }

      .brand-link:hover {
        transform: scale(1.05);
      }

      .brand-icon {
        width: 48px;
        height: 48px;
        background: rgba(255, 255, 255, 0.2);
        border-radius: 12px;
        display: flex;
        align-items: center;
        justify-content: center;
        backdrop-filter: blur(10px);
        transition: all 0.3s ease;
      }

      .brand-link:hover .brand-icon {
        background: rgba(255, 255, 255, 0.3);
        transform: rotate(5deg);
      }

      .brand-text {
        background: linear-gradient(135deg, #fff 0%, #e0e7ff 100%);
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
        background-clip: text;
      }

      .sidebar-nav {
        flex: 1;
        display: flex;
        flex-direction: column;
        gap: 8px;
        padding: 0 16px;
      }

      .sidebar-nav .nav-link {
        display: flex;
        align-items: center;
        gap: 12px;
        padding: 14px 16px;
        color: rgba(255, 255, 255, 0.9);
        text-decoration: none;
        border-radius: 12px;
        font-size: 15px;
        font-weight: 500;
        transition: all 0.3s ease;
        position: relative;
        overflow: hidden;
      }

      .sidebar-nav .nav-link::before {
        content: '';
        position: absolute;
        left: 0;
        top: 0;
        bottom: 0;
        width: 0;
        background: rgba(255, 255, 255, 0.2);
        transition: width 0.3s ease;
      }

      .sidebar-nav .nav-link:hover::before {
        width: 4px;
      }

      .sidebar-nav .nav-link:hover {
        color: white;
        background: rgba(255, 255, 255, 0.15);
        transform: translateX(4px);
      }

      .sidebar-nav .nav-link.active {
        background: rgba(255, 255, 255, 0.25);
        color: white;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
      }

      .sidebar-nav .nav-link.active::before {
        width: 4px;
        background: white;
      }

      .sidebar-nav .nav-link svg {
        flex-shrink: 0;
      }

      .sidebar-footer {
        padding: 24px 16px 0 16px;
        border-top: 1px solid rgba(255, 255, 255, 0.1);
        margin-top: auto;
      }

      .user-info {
        display: flex;
        align-items: center;
        gap: 12px;
        padding: 12px;
        background: rgba(255, 255, 255, 0.1);
        backdrop-filter: blur(10px);
        border-radius: 12px;
        margin-bottom: 12px;
        transition: all 0.3s ease;
      }

      .user-info:hover {
        background: rgba(255, 255, 255, 0.15);
      }

      .user-avatar {
        width: 36px;
        height: 36px;
        background: rgba(255, 255, 255, 0.2);
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        color: white;
      }

      .user-name {
        font-size: 14px;
        font-weight: 500;
        color: white;
        flex: 1;
      }

      .btn-logout {
        width: 100%;
        padding: 12px;
        background: rgba(255, 255, 255, 0.1);
        backdrop-filter: blur(10px);
        border: 1px solid rgba(255, 255, 255, 0.2);
        border-radius: 12px;
        color: white;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        transition: all 0.3s ease;
      }

      .btn-logout:hover {
        background: rgba(220, 53, 69, 0.3);
        border-color: rgba(220, 53, 69, 0.5);
        transform: translateY(-2px);
        box-shadow: 0 4px 12px rgba(220, 53, 69, 0.3);
      }

      /* Topbar de Busca */
      .search-topbar {
        position: fixed;
        top: 0;
        left: 280px;
        right: 0;
        height: 80px;
        background: white;
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
        z-index: 999;
        display: flex;
        align-items: center;
        padding: 0 32px;
        border-bottom: 1px solid #e2e8f0;
      }

      .search-container-top {
        position: relative;
        width: 100%;
        max-width: 800px;
        margin: 0 auto;
      }

      .search-wrapper-top {
        position: relative;
        display: flex;
        align-items: center;
        background: #f7fafc;
        border: 2px solid #e2e8f0;
        border-radius: 12px;
        transition: border-color 0.3s ease, background 0.3s ease, box-shadow 0.3s ease;
        overflow: hidden;
      }

      .search-wrapper-top:focus-within {
        border-color: #667eea;
        background: white;
        box-shadow: 0 0 0 4px rgba(102, 126, 234, 0.1);
      }

      .search-icon-top {
        position: absolute;
        left: 18px;
        width: 24px;
        height: 24px;
        color: #a0aec0;
        pointer-events: none;
        z-index: 1;
      }

      .search-input-top {
        flex: 1;
        padding: 14px 60px 14px 56px;
        background: transparent;
        border: none;
        color: #1a202c;
        font-size: 15px;
        width: 100%;
        outline: none;
      }

      .search-input-top::placeholder {
        color: #a0aec0;
      }

      .search-btn-top {
        position: absolute;
        right: 0;
        top: 0;
        bottom: 0;
        width: 56px;
        padding: 0;
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        border: none;
        border-radius: 0 12px 12px 0;
        color: white;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        transition: background 0.3s ease;
        z-index: 2;
      }

      .search-btn-top svg {
        width: 20px;
        height: 20px;
      }

      .search-btn-top:hover {
        background: linear-gradient(135deg, #5568d3 0%, #6a3d8f 100%);
      }

      .search-results-dropdown-top {
        position: absolute;
        top: calc(100% + 12px);
        left: 0;
        right: 0;
        background: white;
        border-radius: 16px;
        box-shadow: 0 8px 32px rgba(0, 0, 0, 0.15), 0 0 0 1px rgba(0, 0, 0, 0.05);
        max-height: 500px;
        overflow-y: auto;
        z-index: 1001;
        color: #333;
        animation: slideDown 0.3s ease-out;
      }

      @keyframes slideDown {
        from {
          opacity: 0;
          transform: translateY(-10px);
        }
        to {
          opacity: 1;
          transform: translateY(0);
        }
      }

      @keyframes slideDown {
        from {
          opacity: 0;
          transform: translateY(-10px);
        }
        to {
          opacity: 1;
          transform: translateY(0);
        }
      }

      .results-section {
        border-bottom: 1px solid #f1f3f5;
      }

      .results-section:last-child {
        border-bottom: none;
      }

      .results-header {
        padding: 14px 18px;
        background: #e9ecef;
        font-weight: 600;
        font-size: 13px;
        color: #2d3748;
        border-bottom: 1px solid #dee2e6;
        display: flex;
        align-items: center;
        gap: 8px;
        text-transform: uppercase;
        letter-spacing: 0.5px;
      }

      .results-header svg {
        color: #667eea;
      }

      .result-item {
        padding: 14px 18px;
        cursor: pointer;
        transition: all 0.2s ease;
        border-bottom: 1px solid #f8f9fa;
        position: relative;
      }

      .result-item::before {
        content: '';
        position: absolute;
        left: 0;
        top: 0;
        bottom: 0;
        width: 0;
        background: linear-gradient(90deg, #667eea 0%, #764ba2 100%);
        transition: width 0.3s ease;
      }

      .result-item:hover {
        background: #f0f7ff;
        padding-left: 24px;
      }

      .result-item:hover::before {
        width: 4px;
      }

      .result-item:last-child {
        border-bottom: none;
      }

      .result-item-name {
        font-weight: 600;
        color: #1a202c;
        margin-bottom: 6px;
        font-size: 14px;
      }

      .result-item-meta {
        display: flex;
        gap: 12px;
        align-items: center;
        font-size: 12px;
      }

      .meta-text {
        color: #718096;
      }

      .badge {
        padding: 4px 10px;
        border-radius: 12px;
        font-size: 11px;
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

      .no-results-message {
        padding: 48px 24px;
        text-align: center;
        color: #6c757d;
      }

      .no-results-icon {
        font-size: 56px;
        margin-bottom: 16px;
        opacity: 0.5;
        animation: pulse 2s infinite;
      }

      @keyframes pulse {
        0%, 100% { transform: scale(1); opacity: 0.5; }
        50% { transform: scale(1.1); opacity: 0.7; }
      }

      .no-results-text {
        font-size: 14px;
        line-height: 1.6;
        color: #495057;
        white-space: normal;
        word-wrap: break-word;
      }

      @media (max-width: 1024px) {
        .sidebar {
          width: 80px;
        }

        .brand-text {
          display: none;
        }

        .sidebar-nav .nav-link span {
          display: none;
        }

        .sidebar-nav .nav-link {
          justify-content: center;
          padding: 14px;
        }

        .user-name {
          display: none;
        }

        .search-topbar {
          left: 80px;
        }

        .main-content {
          margin-left: 80px;
        }
      }

      @media (max-width: 768px) {
        .sidebar {
          transform: translateX(-100%);
          transition: transform 0.3s ease;
        }

        .search-topbar {
          left: 0;
        }

        .main-content {
          margin-left: 0;
        }
      }
    </style>
  `,
  styles: [],
})
export class NavbarComponent implements OnInit, OnDestroy {
  user: any;
  searchTerm: string = '';
  searchResults: any;
  currentRoute: string = '';
  private searchSubject = new Subject<string>();
  private lastSearchLength: number = 0;

  constructor(
    private authService: AuthService,
    private router: Router,
    private apiService: ApiService,
  ) {
    this.user = this.authService.getCurrentUser();
  }

  ngOnInit() {
    // Detectar mudanças de rota
    this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe((event: any) => {
        this.currentRoute = event.url;
        // Limpar resultados ao mudar de página
        this.searchResults = null;
        this.searchTerm = '';
        this.lastSearchLength = 0;
      });
    
    // Definir rota inicial
    this.currentRoute = this.router.url;

    // Configurar busca em tempo real com debounce
    this.searchSubject
      .pipe(
        debounceTime(200), // Aguarda 200ms após o usuário parar de digitar (reduzido para mais responsividade)
        distinctUntilChanged(), // Só busca se o termo mudou
        switchMap((term: string) => {
          const termTrimmed = term.trim();
          // Busca a partir da primeira letra
          if (termTrimmed.length >= 1) {
            const tipo = this.getTipoBusca();
            return this.apiService.searchDashboard(termTrimmed, tipo);
          } else {
            this.searchResults = null;
            return of(null);
          }
        })
      )
      .subscribe({
        next: (data) => {
          if (data !== null) {
            this.searchResults = data;
          }
        },
        error: (error) => {
          console.error('Erro na busca:', error);
          this.searchResults = null;
        },
      });
  }

  ngOnDestroy() {
    this.searchSubject.complete();
  }

  @HostListener('document:click', ['$event'])
  onClickOutside(event: Event) {
    const target = event.target as HTMLElement;
    if (!target.closest('.search-container')) {
      // Não limpar os resultados, apenas fechar visualmente se necessário
      // Os resultados permanecem até uma nova busca
    }
  }

  onSearchInput() {
    // Busca em tempo real enquanto digita (a partir da primeira letra)
    const termLength = this.searchTerm ? this.searchTerm.trim().length : 0;
    
    if (termLength >= 1) {
      // Se é a primeira letra (passou de 0 para 1), busca imediatamente sem debounce
      if (this.lastSearchLength === 0 && termLength === 1) {
        this.buscarImediato();
      } else {
        // Para letras subsequentes, usa o debounce
        this.searchSubject.next(this.searchTerm);
      }
      this.lastSearchLength = termLength;
    } else {
      this.searchResults = null;
      this.lastSearchLength = 0;
    }
  }

  buscarImediato() {
    // Busca imediata sem debounce para a primeira letra
    const term = this.searchTerm.trim();
    if (term.length >= 1) {
      const tipo = this.getTipoBusca();
      this.apiService.searchDashboard(term, tipo).subscribe({
        next: (data) => {
          this.searchResults = data;
        },
        error: (error) => {
          console.error('Erro na busca:', error);
          this.searchResults = null;
        },
      });
    }
  }

  getTipoBusca(): string | undefined {
    if (this.currentRoute.startsWith('/dashboard')) {
      return 'all'; // Busca todos os tipos
    } else if (this.currentRoute.startsWith('/produtos')) {
      return 'produtos'; // Busca somente produtos
    } else if (this.currentRoute.startsWith('/categorias')) {
      return 'categorias'; // Busca somente categorias
    } else if (this.currentRoute.startsWith('/lojas')) {
      return 'lojas'; // Busca somente lojas
    } else if (this.currentRoute.startsWith('/vitrine')) {
      return 'produtos-ativos'; // Busca somente produtos ativos
    }
    return 'all'; // Padrão: busca todos
  }

  getPlaceholder(): string {
    if (this.currentRoute.startsWith('/dashboard')) {
      return 'Buscar produtos, categorias ou lojas...';
    } else if (this.currentRoute.startsWith('/produtos')) {
      return 'Buscar produtos...';
    } else if (this.currentRoute.startsWith('/categorias')) {
      return 'Buscar categorias...';
    } else if (this.currentRoute.startsWith('/lojas')) {
      return 'Buscar lojas...';
    } else if (this.currentRoute.startsWith('/vitrine')) {
      return 'Buscar produtos ativos...';
    }
    return 'Buscar produtos, categorias ou lojas...';
  }

  temResultados(): boolean {
    if (!this.searchResults) return false;
    const temProdutos = this.searchResults.produtos && this.searchResults.produtos.length > 0;
    const temCategorias = this.searchResults.categorias && this.searchResults.categorias.length > 0;
    const temLojas = this.searchResults.lojas && this.searchResults.lojas.length > 0;
    return temProdutos || temCategorias || temLojas;
  }

  getMensagemSemResultados(): string {
    const termo = this.searchTerm ? this.searchTerm.trim() : '';
    
    if (this.currentRoute.startsWith('/dashboard')) {
      return `Não encontramos nenhum resultado para "${termo}". Tente buscar por produtos, categorias ou lojas com outros termos.`;
    } else if (this.currentRoute.startsWith('/produtos')) {
      return `Nenhum produto encontrado para "${termo}". Tente buscar por nome, descrição ou SKU do produto.`;
    } else if (this.currentRoute.startsWith('/categorias')) {
      return `Nenhuma categoria encontrada para "${termo}". Tente buscar por nome ou descrição da categoria.`;
    } else if (this.currentRoute.startsWith('/lojas')) {
      return `Nenhuma loja encontrada para "${termo}". Tente buscar por nome da loja.`;
    } else if (this.currentRoute.startsWith('/vitrine')) {
      return `Nenhum produto ativo encontrado para "${termo}". Tente buscar por nome, descrição ou SKU do produto.`;
    }
    
    return `Não encontramos nenhum resultado para "${termo}". Tente buscar com outros termos.`;
  }

  buscar() {
    // Dispara a busca imediatamente (sem debounce) quando clicar no botão ou pressionar Enter
    const term = this.searchTerm ? this.searchTerm.trim() : '';
    if (term.length >= 1) {
      this.buscarImediato();
    } else {
      this.searchResults = null;
      this.lastSearchLength = 0;
    }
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
    this.searchResults = null;
    this.searchTerm = '';
    this.lastSearchLength = 0;
    this.router.navigate(['/produtos', produto.id]);
  }

  navegarParaCategoria(categoria: any) {
    this.searchResults = null;
    this.searchTerm = '';
    this.lastSearchLength = 0;
    const nomeSlug = this.criarSlug(categoria.nome);
    this.router.navigate(['/categorias', nomeSlug], { 
      queryParams: { 
        id: categoria.id
      } 
    });
  }

  navegarParaLoja(loja: any) {
    this.searchResults = null;
    this.searchTerm = '';
    this.lastSearchLength = 0;
    const nomeSlug = this.criarSlug(loja.nome);
    this.router.navigate(['/lojas', nomeSlug], { 
      queryParams: { 
        id: loja.id
      } 
    });
  }

  logout() {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}

