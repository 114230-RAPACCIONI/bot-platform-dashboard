import { Component, OnInit } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { BotService } from '../../services/bot.service';
import { SubscriptionService } from '../../services/subscription.service';
import { AnalyticsService } from '../../services/analytics.service';
import { NotificationService } from '../../services/notification.service';
import { SkeletonBlocksComponent } from '../../components/common/skeleton/skeleton-blocks.component';
import { Bot } from '../../models/bot.model';
import { Subscription, SubscriptionStatus, SubscriptionPlan } from '../../models/subscription.model';
import { AnalyticsUsage } from '../../models/analytics.model';
import { getErrorMessage } from '../../utils/error.utils';
import { BotTypeLabelPipe } from '../../pipes/bot-type-label.pipe';
import { PlanLabelPipe } from '../../pipes/plan-label.pipe';
import { SubscriptionStatusLabelPipe } from '../../pipes/subscription-status-label.pipe';

@Component({
  selector: 'app-dashboard-page',
  standalone: true,
  imports: [RouterModule, CommonModule, SkeletonBlocksComponent, BotTypeLabelPipe, PlanLabelPipe, SubscriptionStatusLabelPipe],
  templateUrl: './dashboard-page.component.html',
  styleUrl: './dashboard-page.component.css'
})
export class DashboardPageComponent implements OnInit {
  bots: Bot[] = [];
  subscription: Subscription | null = null;
  usage: AnalyticsUsage | null = null;
  isLoading: boolean = true;
  errorMessage: string = '';

  constructor(
    private botService: BotService,
    private subscriptionService: SubscriptionService,
    private analyticsService: AnalyticsService,
    private router: Router,
    private notification: NotificationService
  ) {}

  ngOnInit(): void {
    this.loadData();
  }

  retryLoad(): void {
    this.errorMessage = '';
    this.loadData();
  }

  loadData(): void {
    this.isLoading = true;
    this.errorMessage = '';

    // Cargar bots
    this.botService.getMyBots().subscribe({
      next: (bots) => {
        this.bots = bots.slice(0, 5); // Últimos 5 bots
        this.isLoading = false;
      },
      error: (error) => {
        this.errorMessage = getErrorMessage(error, 'Error al cargar los bots');
        this.notification.error(this.errorMessage);
        this.isLoading = false;
      }
    });

    // Cargar suscripción
    this.subscriptionService.getCurrentSubscription().subscribe({
      next: (subscription) => {
        this.subscription = subscription;
      },
      error: () => {
        // Si no hay suscripción, no es crítico
      }
    });

    // Cargar métricas de uso
    this.analyticsService.getCurrentUsage().subscribe({
      next: (usage) => {
        this.usage = usage;
      },
      error: () => {
        // Si falla analytics, no rompemos el dashboard
      }
    });
  }

  getActiveBotsCount(): number {
    // Si ya tenemos métricas desde el backend, usar esas
    if (this.usage) {
      return this.usage.activeBots;
    }
    // Fallback: contar bots activos cargados
    return this.bots.filter(bot => bot.active).length;
  }

  getPlanBotLimit(): string {
    if (!this.subscription) {
      return '';
    }

    switch (this.subscription.plan) {
      case SubscriptionPlan.FREE:
        return '1';
      case SubscriptionPlan.STARTER:
        return '3';
      case SubscriptionPlan.PROFESSIONAL:
        return '10';
      case SubscriptionPlan.ENTERPRISE:
      default:
        return '∞';
    }
  }

  getMessagesThisMonth(): number {
    return this.usage?.totalMessagesThisMonth ?? 0;
  }

  getMessageLimit(): string {
    if (this.usage) {
      if (this.usage.messageLimit === -1) {
        return '∞';
      }
      if (this.usage.messageLimit > 0) {
        return this.usage.messageLimit.toString();
      }
    }

    if (!this.subscription) {
      return '0';
    }

    switch (this.subscription.plan) {
      case SubscriptionPlan.FREE:
        return '100';
      case SubscriptionPlan.STARTER:
        return '1000';
      case SubscriptionPlan.PROFESSIONAL:
        return '10000';
      case SubscriptionPlan.ENTERPRISE:
      default:
        return '∞';
    }
  }

  getUsageChartPercent(): number {
    if (!this.usage || this.usage.messageLimit <= 0) return 0;
    if (this.usage.messageLimit === -1) return 0;
    const total = this.usage.totalMessagesThisMonth ?? 0;
    return Math.min(100, Math.round((total / this.usage.messageLimit) * 100));
  }

  getApiUsageText(): string {
    if (!this.usage) {
      return 'Sin datos';
    }

    if (this.usage.messageLimit === -1) {
      const total = this.usage.totalMessagesThisMonth ?? 0;
      return `${total} mensajes`;
    }

    if (this.usage.usagePercentage !== undefined && this.usage.usagePercentage >= 0) {
      return `${this.usage.usagePercentage.toFixed(1)}% del límite`;
    }

    return 'Sin datos';
  }

  getDaysRemaining(): number {
    if (!this.subscription || this.subscription.status !== SubscriptionStatus.TRIAL) {
      return 0;
    }
    
    if (this.subscription.endDate) {
      const endDate = new Date(this.subscription.endDate);
      const today = new Date();
      const diffTime = endDate.getTime() - today.getTime();
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      return diffDays > 0 ? diffDays : 0;
    }
    
    return 0;
  }

  goToBots(): void {
    this.router.navigate(['/bots']);
  }

  goToCreateBot(): void {
    this.router.navigate(['/bots/new']);
  }

  goToApiKeys(): void {
    this.router.navigate(['/api-keys']);
  }

  goToSubscription(): void {
    this.router.navigate(['/subscription']);
  }
}
