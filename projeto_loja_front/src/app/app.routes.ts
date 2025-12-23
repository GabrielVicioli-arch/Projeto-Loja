import { Routes } from '@angular/router';
import { DashboardComponent } from './pages/dashboard/dashboard.component';
import { CategoriasComponent } from './pages/categorias/categorias.component';
import { ProdutosComponent } from './pages/produtos/produtos.component';
import { LojasComponent } from './pages/lojas/lojas.component';
import { LoginComponent } from './pages/login/login.component';
import { AcoesComponent } from './pages/acoes/acoes.component';
import { VitrineComponent } from './pages/vitrine/vitrine.component';
import { authGuard } from './guards/auth.guard';

export const routes: Routes = [
  { path: 'login', component: LoginComponent },
  { path: '', redirectTo: '/dashboard', pathMatch: 'full' },
  { path: 'dashboard', component: DashboardComponent, canActivate: [authGuard] },
  { path: 'categorias', component: CategoriasComponent, canActivate: [authGuard] },
  { path: 'categorias/:slug', component: CategoriasComponent, canActivate: [authGuard] },
  { path: 'produtos', component: ProdutosComponent, canActivate: [authGuard] },
  { path: 'produtos/:id', component: ProdutosComponent, canActivate: [authGuard] },
  { path: 'lojas', component: LojasComponent, canActivate: [authGuard] },
  { path: 'lojas/:slug', component: LojasComponent, canActivate: [authGuard] },
  { path: 'acoes', component: AcoesComponent, canActivate: [authGuard] },
  { path: 'vitrine', component: VitrineComponent, canActivate: [authGuard] },
];

