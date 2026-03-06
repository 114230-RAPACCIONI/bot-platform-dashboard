import { inject } from '@angular/core';
import { Router, CanActivateFn } from '@angular/router';
import { AuthService } from '../services/auth.service';

/**
 * Solo permite acceso si el usuario está autenticado y es super admin.
 * Usado para rutas /admin/**.
 */
export const superAdminGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (!authService.isAuthenticated()) {
    router.navigate(['/login']);
    return false;
  }
  if (!authService.isSuperAdmin()) {
    router.navigate(['/dashboard']);
    return false;
  }
  return true;
};
