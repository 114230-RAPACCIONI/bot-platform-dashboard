import { Component, OnInit } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { CommonModule, DatePipe } from '@angular/common';
import { SubscriptionService } from '../../services/subscription.service';
import { Subscription, SubscriptionPlan, SubscriptionStatus, ChangePlanRequest } from '../../models/subscription.model';

@Component({
  selector: 'app-subscription-page',
  standalone: true,
  imports: [RouterModule, CommonModule, DatePipe],
  templateUrl: './subscription-page.component.html',
  styleUrl: './subscription-page.component.css'
})
export class SubscriptionPageComponent implements OnInit {
  currentSubscription: Subscription | null = null;
  availablePlans: SubscriptionPlan[] = [];
  isLoading: boolean = true;
  showCancelModal: boolean = false;
  showUpgradeModal: boolean = false;
  selectedPlan: SubscriptionPlan | null = null;

  constructor(
    private subscriptionService: SubscriptionService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadData();
  }

  loadData(): void {
    this.isLoading = true;
    
    this.subscriptionService.getCurrentSubscription().subscribe({
      next: (subscription) => {
        this.currentSubscription = subscription;
        this.isLoading = false;
      },
      error: () => {
        this.isLoading = false;
      }
    });

    this.subscriptionService.getAvailablePlans().subscribe({
      next: (plans) => {
        this.availablePlans = plans;
      }
    });
  }

  getPlanPrice(plan: SubscriptionPlan): string {
    const prices: Record<SubscriptionPlan, string> = {
      [SubscriptionPlan.FREE]: '$0/mes',
      [SubscriptionPlan.STARTER]: '$29/mes',
      [SubscriptionPlan.PROFESSIONAL]: '$99/mes',
      [SubscriptionPlan.ENTERPRISE]: '$299/mes'
    };
    return prices[plan] || '$0/mes';
  }

  getPlanFeatures(plan: SubscriptionPlan): string[] {
    const features: Record<SubscriptionPlan, string[]> = {
      [SubscriptionPlan.FREE]: ['1 Bot', '100 mensajes/mes', 'Integraciones básicas', 'Soporte básico'],
      [SubscriptionPlan.STARTER]: ['3 Bots', '1,000 mensajes/mes', 'Integraciones básicas', 'Soporte estándar'],
      [SubscriptionPlan.PROFESSIONAL]: ['10 Bots', '10,000 mensajes/mes', 'Todas las integraciones', 'Soporte prioritario'],
      [SubscriptionPlan.ENTERPRISE]: ['Bots ilimitados', 'Mensajes ilimitados', 'Todas las integraciones + White-label', 'Soporte dedicado']
    };
    return features[plan] || [];
  }

  isCurrentPlan(plan: SubscriptionPlan): boolean {
    return this.currentSubscription?.plan === plan;
  }

  canUpgrade(plan: SubscriptionPlan): boolean {
    if (!this.currentSubscription) return true;
    const planOrder = [SubscriptionPlan.FREE, SubscriptionPlan.STARTER, SubscriptionPlan.PROFESSIONAL, SubscriptionPlan.ENTERPRISE];
    const currentIndex = planOrder.indexOf(this.currentSubscription.plan);
    const targetIndex = planOrder.indexOf(plan);
    return targetIndex > currentIndex;
  }

  openUpgradeModal(plan: SubscriptionPlan): void {
    this.selectedPlan = plan;
    this.showUpgradeModal = true;
  }

  closeUpgradeModal(): void {
    this.showUpgradeModal = false;
    this.selectedPlan = null;
  }

  confirmUpgrade(): void {
    if (!this.selectedPlan) return;

    const request: ChangePlanRequest = { plan: this.selectedPlan };
    
    this.subscriptionService.changePlan(request).subscribe({
      next: () => {
        this.closeUpgradeModal();
        this.loadData();
        alert('Plan actualizado exitosamente');
      },
      error: (error) => {
        alert('Error al actualizar el plan: ' + (error.message || 'Error desconocido'));
      }
    });
  }

  openCancelModal(): void {
    this.showCancelModal = true;
  }

  closeCancelModal(): void {
    this.showCancelModal = false;
  }

  confirmCancel(): void {
    this.subscriptionService.cancelSubscription().subscribe({
      next: () => {
        this.closeCancelModal();
        this.loadData();
        alert('Suscripción cancelada. Tendrás acceso hasta el final del período pagado.');
      },
      error: (error) => {
        alert('Error al cancelar la suscripción: ' + (error.message || 'Error desconocido'));
      }
    });
  }

  getDaysRemaining(): number {
    if (!this.currentSubscription || this.currentSubscription.status !== SubscriptionStatus.TRIAL) {
      return 0;
    }
    
    if (this.currentSubscription.endDate) {
      const endDate = new Date(this.currentSubscription.endDate);
      const today = new Date();
      const diffTime = endDate.getTime() - today.getTime();
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      return diffDays > 0 ? diffDays : 0;
    }
    
    return 0;
  }

  protected readonly SubscriptionPlan = SubscriptionPlan;
  protected readonly SubscriptionStatus = SubscriptionStatus;
}
