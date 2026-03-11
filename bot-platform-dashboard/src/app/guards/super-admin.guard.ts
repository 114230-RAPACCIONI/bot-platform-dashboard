import { inject } from '@angular/core';
import { Router, CanActivateFn } from '@angular/router';
import { map, catchError, of } from 'rxjs';
import { AuthService } from '../services/auth.service';

/**
 * Solo permite acceso si el usuario está autenticado y es super admin.
 * Revalida el rol con el backend (GET /api/v1/auth/me) al entrar en /admin.
 */
export const superAdminGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (!authService.isAuthenticated()) {
    router.navigate(['/login']);
    return false;
  }

  return authService.getCurrentUser().pipe(
    map(user => {
      if (user?.superAdmin !== undefined) {
        localStorage.setItem('superAdmin', user.superAdmin ? 'true' : 'false');
      }
      if (!authService.isSuperAdmin()) {
        router.navigate(['/dashboard']);
        return false;
      }
      return true;
    }),
    catchError(() => {
      router.navigate(['/dashboard']);
      return of(false);
    })
  );
};
