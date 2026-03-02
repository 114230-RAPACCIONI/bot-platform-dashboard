import { Component, OnInit } from '@angular/core';
import { RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { SubscriptionService } from '../../services/subscription.service';
import { NotificationService } from '../../services/notification.service';
import { getErrorMessage } from '../../utils/error.utils';
import { SkeletonBlocksComponent } from '../../components/common/skeleton/skeleton-blocks.component';
import { PlanLabelPipe } from '../../pipes/plan-label.pipe';

@Component({
  selector: 'app-usage-page',
  standalone: true,
  imports: [RouterModule, CommonModule, SkeletonBlocksComponent, PlanLabelPipe],
  templateUrl: './usage-page.component.html',
  styleUrl: './usage-page.component.css'
})
export class UsagePageComponent implements OnInit {
  usage: {
    currentCount: number;
    messageLimit: number;
    botCount: number;
    botLimit: number;
    usagePercentage: number;
    plan: string;
    byBot?: Array<{ botId: string; messages: number }>;
    byApiKey?: Array<{ keyId: string; calls: number }>;
  } | null = null;
  isLoading = true;
  errorMessage = '';

  constructor(
    private subscriptionService: SubscriptionService,
    private notification: NotificationService
  ) {}

  ngOnInit(): void {
    this.loadUsage();
  }

  loadUsage(): void {
    this.isLoading = true;
    this.subscriptionService.getUsage().subscribe({
      next: (u) => {
        this.usage = u;
        this.isLoading = false;
      },
      error: (err) => {
        this.errorMessage = getErrorMessage(err, 'Error al cargar uso');
        this.notification.error(this.errorMessage);
        this.isLoading = false;
      }
    });
  }

  get messagePercent(): number {
    if (!this.usage || this.usage.messageLimit <= 0) return 0;
    return Math.min(100, Math.round(this.usage.usagePercentage));
  }

  get isNearLimit(): boolean {
    return (this.usage?.usagePercentage ?? 0) >= 80;
  }

  get hasNoBreakdown(): boolean {
    if (!this.usage) return true;
    const byBot = this.usage.byBot?.length ?? 0;
    const byApiKey = this.usage.byApiKey?.length ?? 0;
    return byBot === 0 && byApiKey === 0;
  }

  messageLimitLabel(limit: number): string {
    return limit === -1 ? 'Ilimitado' : String(limit);
  }
}
