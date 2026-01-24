import { Component, OnInit } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { BotService } from '../../services/bot.service';
import { SubscriptionService } from '../../services/subscription.service';
import { Bot } from '../../models/bot.model';
import { Subscription, SubscriptionStatus } from '../../models/subscription.model';

@Component({
  selector: 'app-dashboard-page',
  standalone: true,
  imports: [RouterModule, CommonModule],
  templateUrl: './dashboard-page.component.html',
  styleUrl: './dashboard-page.component.css'
})
export class DashboardPageComponent implements OnInit {
  bots: Bot[] = [];
  subscription: Subscription | null = null;
  isLoading: boolean = true;
  errorMessage: string = '';

  constructor(
    private botService: BotService,
    private subscriptionService: SubscriptionService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadData();
  }

  loadData(): void {
    this.isLoading = true;
    
    // Cargar bots
    this.botService.getMyBots().subscribe({
      next: (bots) => {
        this.bots = bots.slice(0, 5); // Últimos 5 bots
        this.isLoading = false;
      },
      error: (error) => {
        this.errorMessage = 'Error al cargar los bots';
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
  }

  getActiveBotsCount(): number {
    return this.bots.filter(bot => bot.active).length;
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
