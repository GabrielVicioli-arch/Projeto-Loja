import { Component, OnInit } from '@angular/core';
import { RouterOutlet, Router, NavigationEnd } from '@angular/router';
import { CommonModule } from '@angular/common';
import { NavbarComponent } from './components/navbar/navbar.component';
import { filter } from 'rxjs/operators';
import { AuthService } from './services/auth.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet, NavbarComponent],
  template: `
    <div *ngIf="showNavbar" class="app-layout">
      <app-navbar></app-navbar>
      <div class="main-content">
        <router-outlet></router-outlet>
      </div>
    </div>
    <div *ngIf="!showNavbar" class="container">
      <router-outlet></router-outlet>
    </div>
  `,
  styles: [`
    .app-layout {
      display: flex;
      min-height: 100vh;
    }

    .main-content {
      flex: 1;
      margin-left: 280px;
      padding-top: 100px;
      padding-left: 24px;
      padding-right: 24px;
      padding-bottom: 24px;
      transition: margin-left 0.3s ease;
      min-height: 100vh;
    }

    @media (max-width: 1024px) {
      .main-content {
        margin-left: 80px;
        padding-top: 100px;
      }
    }

    @media (max-width: 768px) {
      .main-content {
        margin-left: 0;
        padding-top: 100px;
      }
    }
  `],
})
export class AppComponent implements OnInit {
  title = 'CMS Loja de Roupas';
  showNavbar: boolean = false;

  constructor(
    private router: Router,
    private authService: AuthService,
  ) {
    this.router.events
      .pipe(filter((event: any) => event instanceof NavigationEnd))
      .subscribe((event: NavigationEnd) => {
        this.updateNavbar(event.url);
      });
  }

  ngOnInit() {
    this.updateNavbar(this.router.url);
  }

  updateNavbar(url: string) {
    this.showNavbar = url !== '/login' && this.authService.isAuthenticated();
  }
}

