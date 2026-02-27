import { Component, OnInit } from '@angular/core';
import { RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { SubscriptionService } from '../../services/subscription.service';
import { NotificationService } from '../../services/notification.service';
import { getErrorMessage } from '../../utils/error.utils';
import { SkeletonBlocksComponent } from '../../components/common/skeleton/skeleton-blocks.component';

@Component({
  selector: 'app-usage-page',
  standalone: true,
  imports: [RouterModule, CommonModule, SkeletonBlocksComponent],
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
}
