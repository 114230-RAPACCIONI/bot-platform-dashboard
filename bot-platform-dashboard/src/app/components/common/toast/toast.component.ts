import { Component, inject, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Subscription } from 'rxjs';
import {
  Notification,
  NotificationService,
  NotificationType,
} from '../../../services/notification.service';

@Component({
  selector: 'app-toast',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './toast.component.html',
  styleUrl: './toast.component.css',
})
export class ToastComponent implements OnDestroy {
  private notificationService = inject(NotificationService);
  private subscription?: Subscription;

  toasts: Array<Notification & { visible: boolean }> = [];

  constructor() {
    this.subscription = this.notificationService.notifications$.subscribe(
      (notification) => {
        const toast = { ...notification, visible: true };
        this.toasts.push(toast);

        const duration = notification.duration ?? 4000;
        setTimeout(() => {
          this.dismiss(toast.id);
        }, duration);
      }
    );
  }

  ngOnDestroy(): void {
    this.subscription?.unsubscribe();
  }

  dismiss(id: string): void {
    const toast = this.toasts.find((t) => t.id === id);
    if (toast) {
      toast.visible = false;
      setTimeout(() => {
        this.toasts = this.toasts.filter((t) => t.id !== id);
      }, 300);
    }
  }

  getIcon(type: NotificationType): string {
    switch (type) {
      case 'success':
        return '✓';
      case 'error':
        return '✕';
      case 'warning':
        return '!';
      case 'info':
      default:
        return 'ℹ';
    }
  }

  getClass(type: NotificationType): string {
    return `toast-${type}`;
  }
}
