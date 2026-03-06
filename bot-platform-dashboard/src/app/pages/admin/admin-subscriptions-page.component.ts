import { Component, OnInit } from '@angular/core';
import { RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AdminService, AdminPage, AdminSubscriptionSummary } from '../../services/admin.service';
import { getErrorMessage } from '../../utils/error.utils';
import { NotificationService } from '../../services/notification.service';

@Component({
  selector: 'app-admin-subscriptions-page',
  standalone: true,
  imports: [RouterModule, CommonModule, FormsModule],
  templateUrl: './admin-subscriptions-page.component.html'
})
export class AdminSubscriptionsPageComponent implements OnInit {
  page: AdminPage<AdminSubscriptionSummary> | null = null;
  currentPage = 0;
  size = 20;
  isLoading = true;
  errorMessage = '';
  triggerUserId = '';
  triggerPlan = 'PRO';
  triggerExtId = '';
  triggerLoading = false;

  constructor(private adminService: AdminService, private notification: NotificationService) {}

  ngOnInit(): void { this.load(); }
  load(): void {
    this.isLoading = true;
    this.adminService.listSubscriptions(this.currentPage, this.size).subscribe({
      next: (data) => { this.page = data; this.isLoading = false; },
      error: (err) => { this.errorMessage = getErrorMessage(err, 'Error'); this.notification.error(this.errorMessage); this.isLoading = false; }
    });
  }
  prev(): void { this.currentPage--; this.load(); }
  next(): void { this.currentPage++; this.load(); }

  triggerActivation(): void {
    const userId = parseInt(this.triggerUserId, 10);
    if (!userId || !this.triggerPlan) {
      this.notification.warning('userId y plan son obligatorios');
      return;
    }
    this.triggerLoading = true;
    this.adminService.triggerSubscriptionActivation(userId, this.triggerPlan, this.triggerExtId || undefined).subscribe({
      next: () => { this.notification.success('Activación disparada'); this.triggerLoading = false; this.load(); },
      error: (err) => { this.notification.error(getErrorMessage(err, 'Error')); this.triggerLoading = false; }
    });
  }
}
