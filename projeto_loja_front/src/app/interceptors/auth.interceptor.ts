import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const router = inject(Router);

  // Não adiciona token em requisições de login
  if (req.url.includes('/auth/login')) {
    return next(req);
  }

  const token = localStorage.getItem('token');
  if (token) {
    const cloned = req.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`,
      },
    });
    return next(cloned).pipe(
      catchError((error) => {
        // Se receber 401 (Unauthorized), token expirou ou é inválido
        if (error.status === 401) {
          // Limpar token e redirecionar para login
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          router.navigate(['/login']);
        }
        return throwError(() => error);
      })
    );
  }
  
  // Se não tem token e não é login, redirecionar para login
  if (!req.url.includes('/auth/login')) {
    router.navigate(['/login']);
  }
  
  return next(req);
};

