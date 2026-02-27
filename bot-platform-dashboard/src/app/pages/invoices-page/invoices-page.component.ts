import { Component, OnInit } from '@angular/core';
import { RouterModule } from '@angular/router';
import { CommonModule, DatePipe } from '@angular/common';
import { SubscriptionService } from '../../services/subscription.service';
import { NotificationService } from '../../services/notification.service';
import { Invoice } from '../../models/invoice.model';
import { getErrorMessage } from '../../utils/error.utils';
import { SkeletonBlocksComponent } from '../../components/common/skeleton/skeleton-blocks.component';

@Component({
  selector: 'app-invoices-page',
  standalone: true,
  imports: [RouterModule, CommonModule, DatePipe, SkeletonBlocksComponent],
  templateUrl: './invoices-page.component.html',
  styleUrl: './invoices-page.component.css'
})
export class InvoicesPageComponent implements OnInit {
  invoices: Invoice[] = [];
  isLoading = true;
  errorMessage = '';

  constructor(
    private subscriptionService: SubscriptionService,
    private notification: NotificationService
  ) {}

  ngOnInit(): void {
    this.loadInvoices();
  }

  loadInvoices(): void {
    this.isLoading = true;
    this.subscriptionService.getInvoices().subscribe({
      next: (list) => {
        this.invoices = list;
        this.isLoading = false;
      },
      error: (err) => {
        this.errorMessage = getErrorMessage(err, 'Error al cargar facturas');
        this.notification.error(this.errorMessage);
        this.isLoading = false;
      }
    });
  }

  getStatusClass(status: string): string {
    if (status === 'PAID') return 'status-paid';
    if (status === 'PENDING') return 'status-pending';
    return 'status-failed';
  }

  getStatusLabel(status: string): string {
    if (status === 'PAID') return 'Pagada';
    if (status === 'PENDING') return 'Pendiente';
    if (status === 'FAILED') return 'Fallida';
    return status;
  }
}
