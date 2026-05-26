import { Component, OnDestroy, OnInit } from '@angular/core';
import { Router, RouterModule, ActivatedRoute } from '@angular/router';
import { CommonModule, DatePipe } from '@angular/common';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { SubscriptionService } from '../../services/subscription.service';
import { NotificationService } from '../../services/notification.service';
import { Subscription, SubscriptionPlan, SubscriptionStatus, ChangePlanRequest } from '../../models/subscription.model';
import { LoadingSpinnerComponent } from '../../components/common/loading-spinner/loading-spinner.component';
import { getErrorMessage } from '../../utils/error.utils';
import { PlanLabelPipe } from '../../pipes/plan-label.pipe';
import { SubscriptionStatusLabelPipe } from '../../pipes/subscription-status-label.pipe';

@Component({
  selector: 'app-subscription-page',
  standalone: true,
  imports: [RouterModule, CommonModule, DatePipe, LoadingSpinnerComponent, PlanLabelPipe, SubscriptionStatusLabelPipe],
  templateUrl: './subscription-page.component.html',
  styleUrl: './subscription-page.component.css'
})
export class SubscriptionPageComponent implements OnInit, OnDestroy {
  currentSubscription: Subscription | null = null;
  availablePlans: SubscriptionPlan[] = [];
  isLoading: boolean = true;
  isPaying: boolean = false;
  showCancelModal: boolean = false;
  isCancelling: boolean = false;
  showUpgradeModal: boolean = false;
  selectedPlan: SubscriptionPlan | null = null;
  isChangingPlan: boolean = false;
  private destroy$ = new Subject<void>();
  private pendingTimeouts: ReturnType<typeof setTimeout>[] = [];

  constructor(
    private subscriptionService: SubscriptionService,
    private router: Router,
    private route: ActivatedRoute,
    private notification: NotificationService
  ) {}

  ngOnInit(): void {
    this.loadData();
    this.checkPaymentReturn();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
    this.pendingTimeouts.forEach(t => clearTimeout(t));
    this.pendingTimeouts = [];
  }

  /** URL a la que Mercado Pago redirige después del pago. */
  getPaymentReturnUrl(): string {
    if (typeof window === 'undefined') return '';
    return `${window.location.origin}/subscription`;
  }

  /** Revisa si el usuario vuelve de Mercado Pago (query params status, payment_id, preapproval_id). */
  private checkPaymentReturn(): void {
    this.route.queryParams.pipe(takeUntil(this.destroy$)).subscribe((params) => {
      const status = params['status'];
      const paymentId = params['payment_id'] || params['collection_id'];
      const preapprovalId = params['preapproval_id'];
      const preferenceId = params['preference_id'];
      if (!status) return;
      if (status === 'success' || status === 'authorized') {
        this.notification.success('Suscripción activada. Se cobrará automáticamente cada mes.');
        const params = preapprovalId
          ? { preapproval_id: preapprovalId }
          : paymentId
            ? { payment_id: paymentId, preference_id: preferenceId || '' }
            : undefined;
        if (params) {
          this.subscriptionService.notifyPaymentReturn('success', params).subscribe({
            next: () => this.loadDataWithRetry(3),
            error: () => this.loadDataWithRetry(3)
          });
        } else {
          this.loadDataWithRetry(3);
        }
      } else if (status === 'failure') {
        this.notification.error('El pago no pudo completarse. Podés intentar de nuevo.');
      } else if (status === 'pending') {
        this.notification.info('Pago pendiente. Te avisaremos cuando se acredite.');
        this.loadDataWithRetry(2);
      }
      this.router.navigate([], { relativeTo: this.route, queryParams: {}, queryParamsHandling: '' });
    });
  }

  /** Recarga datos y reintenta si el webhook aún no procesó (para pagos recién completados). */
  private loadDataWithRetry(maxRetries: number): void {
    let attempt = 0;
    const tryLoad = () => {
      attempt++;
      this.subscriptionService.getCurrentSubscription().pipe(takeUntil(this.destroy$)).subscribe({
        next: (subscription) => {
          this.currentSubscription = subscription;
          this.isLoading = false;
          if (attempt < maxRetries) {
            this.pendingTimeouts.push(setTimeout(tryLoad, 2000));
          }
        },
        error: () => {
          this.isLoading = false;
          if (attempt < maxRetries) {
            this.pendingTimeouts.push(setTimeout(tryLoad, 2000));
          }
        }
      });
    };
    tryLoad();
  }

  loadData(): void {
    this.isLoading = true;
    
    this.subscriptionService.getCurrentSubscription().subscribe({
      next: (subscription) => {
        this.currentSubscription = subscription;
        this.isLoading = false;
      },
      error: (error) => {
        this.isLoading = false;
        this.notification.error(getErrorMessage(error, 'Error al cargar la suscripción'));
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

  isPaidPlan(plan: SubscriptionPlan | null): boolean {
    if (!plan) return false;
    return plan === SubscriptionPlan.STARTER || plan === SubscriptionPlan.PROFESSIONAL || plan === SubscriptionPlan.ENTERPRISE;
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

    if (this.selectedPlan === SubscriptionPlan.FREE) {
      this.isChangingPlan = true;
      const request: ChangePlanRequest = { plan: this.selectedPlan };
      this.subscriptionService.changePlan(request).subscribe({
        next: () => {
          this.closeUpgradeModal();
          this.loadData();
          this.notification.success('Plan actualizado exitosamente');
          this.isChangingPlan = false;
        },
        error: (error) => {
          this.notification.error(getErrorMessage(error, 'Error al actualizar el plan'));
          this.isChangingPlan = false;
        }
      });
      return;
    }

    this.isPaying = true;
    const backUrl = this.getPaymentReturnUrl();
    this.subscriptionService.createPaymentPreference(this.selectedPlan, backUrl).subscribe({
      next: (res) => {
        this.closeUpgradeModal();
        window.location.href = res.preference_url;
      },
      error: (error) => {
        this.isPaying = false;
        const body = error.error;
        if (body?.error === 'payment_not_configured') {
          this.notification.error(body.message || 'Mercado Pago no está configurado. Contacte al administrador.');
        } else {
          this.notification.error(getErrorMessage(error, 'Error al iniciar el pago'));
        }
      }
    });
  }

  openCancelModal(): void {
    this.showCancelModal = true;
  }

  closeCancelModal(): void {
    if (!this.isCancelling) {
      this.showCancelModal = false;
    }
  }

  confirmCancel(): void {
    this.isCancelling = true;
    this.subscriptionService.cancelSubscription().subscribe({
      next: () => {
        this.showCancelModal = false;
        this.isCancelling = false;
        this.loadData();
        this.notification.success('Suscripción cancelada. Tendrás acceso hasta el final del período.');
      },
      error: (error) => {
        this.notification.error(getErrorMessage(error, 'Error al cancelar la suscripción'));
        this.isCancelling = false;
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
