import { Routes } from '@angular/router';
import { authGuard } from './guards/auth.guard';
import { guestGuard } from './guards/guest.guard';
import { LandingPageComponent } from './pages/landing-page/landing-page.component';
import { LoginPageComponent } from './pages/login-page/login-page.component';
import { RegisterPageComponent } from './pages/register-page/register-page.component';
import { MainLayoutComponent } from './components/layout/main-layout/main-layout.component';
import { DashboardPageComponent } from './pages/dashboard-page/dashboard-page.component';
import { BotsPageComponent } from './pages/bots-page/bots-page.component';
import { BotFormPageComponent } from './pages/bot-form-page/bot-form-page.component';
import { BotDetailPageComponent } from './pages/bot-detail-page/bot-detail-page.component';
import { ApiKeysPageComponent } from './pages/api-keys-page/api-keys-page.component';
import { SubscriptionPageComponent } from './pages/subscription-page/subscription-page.component';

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
    path: '',
    component: MainLayoutComponent,
    canActivate: [authGuard],
    children: [
      {
        path: 'dashboard',
        component: DashboardPageComponent
      },
      {
        path: 'bots',
        component: BotsPageComponent
      },
      {
        path: 'bots/new',
        component: BotFormPageComponent
      },
      {
        path: 'bots/:id',
        component: BotDetailPageComponent
      },
      {
        path: 'bots/:id/config',
        component: BotFormPageComponent
      },
      {
        path: 'api-keys',
        component: ApiKeysPageComponent
      },
      {
        path: 'subscription',
        component: SubscriptionPageComponent
      }
    ]
  },
  {
    path: '**',
    redirectTo: '/dashboard'
  }
];
