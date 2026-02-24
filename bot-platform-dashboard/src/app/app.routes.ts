import { Routes } from '@angular/router';
import { authGuard } from './guards/auth.guard';
import { guestGuard } from './guards/guest.guard';
import { LandingPageComponent } from './pages/landing-page/landing-page.component';
import { LoginPageComponent } from './pages/login-page/login-page.component';
import { RegisterPageComponent } from './pages/register-page/register-page.component';
import { MainLayoutComponent } from './components/layout/main-layout/main-layout.component';

export const routes: Routes = [
  {
    path: '',
    component: LandingPageComponent,
    canActivate: [guestGuard]
  },
  {
    path: 'login',
    component: LoginPageComponent,
    canActivate: [guestGuard]
  },
  {
    path: 'register',
    component: RegisterPageComponent,
    canActivate: [guestGuard]
  },
  {
    path: 'forgot-password',
    loadComponent: () =>
      import('./pages/forgot-password-page/forgot-password-page.component').then(m => m.ForgotPasswordPageComponent),
    canActivate: [guestGuard]
  },
  {
    path: 'reset-password',
    loadComponent: () =>
      import('./pages/reset-password-page/reset-password-page.component').then(m => m.ResetPasswordPageComponent),
    canActivate: [guestGuard]
  },
  {
    path: '',
    component: MainLayoutComponent,
    canActivate: [authGuard],
    children: [
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./pages/dashboard-page/dashboard-page.component').then(m => m.DashboardPageComponent)
      },
      {
        path: 'bots',
        loadComponent: () =>
          import('./pages/bots-page/bots-page.component').then(m => m.BotsPageComponent)
      },
      {
        path: 'bots/new',
        loadComponent: () =>
          import('./pages/bot-form-page/bot-form-page.component').then(m => m.BotFormPageComponent)
      },
      {
        path: 'bots/:id',
        loadComponent: () =>
          import('./pages/bot-detail-page/bot-detail-page.component').then(m => m.BotDetailPageComponent)
      },
      {
        path: 'bots/:id/config',
        loadComponent: () =>
          import('./pages/bot-form-page/bot-form-page.component').then(m => m.BotFormPageComponent)
      },
      {
        path: 'api-keys',
        loadComponent: () =>
          import('./pages/api-keys-page/api-keys-page.component').then(m => m.ApiKeysPageComponent)
      },
      {
        path: 'subscription',
        loadComponent: () =>
          import('./pages/subscription-page/subscription-page.component').then(m => m.SubscriptionPageComponent)
      },
      {
        path: 'analytics',
        loadComponent: () =>
          import('./pages/analytics-page/analytics-page.component').then(m => m.AnalyticsPageComponent)
      },
      {
        path: 'settings',
        loadComponent: () =>
          import('./pages/settings-page/settings-layout.component').then(m => m.SettingsLayoutComponent),
        children: [
          { path: '', redirectTo: 'account', pathMatch: 'full' },
          {
            path: 'account',
            loadComponent: () =>
              import('./pages/settings-page/settings-account.component').then(m => m.SettingsAccountComponent)
          },
          {
            path: 'security',
            loadComponent: () =>
              import('./pages/settings-page/settings-security.component').then(m => m.SettingsSecurityComponent)
          }
        ]
      }
    ]
  },
  {
    path: '**',
    redirectTo: '/dashboard'
  }
];
