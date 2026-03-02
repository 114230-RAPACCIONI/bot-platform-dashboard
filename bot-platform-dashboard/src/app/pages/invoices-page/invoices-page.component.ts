import { Component, OnInit } from '@angular/core';
import { RouterModule } from '@angular/router';
import { CommonModule, DatePipe } from '@angular/common';
import { SubscriptionService } from '../../services/subscription.service';
import { NotificationService } from '../../services/notification.service';
import { Invoice } from '../../models/invoice.model';
import { getErrorMessage } from '../../utils/error.utils';
import { SkeletonBlocksComponent } from '../../components/common/skeleton/skeleton-blocks.component';
import { PlanLabelPipe } from '../../pipes/plan-label.pipe';

@Component({
  selector: 'app-invoices-page',
  standalone: true,
  imports: [RouterModule, CommonModule, DatePipe, SkeletonBlocksComponent, PlanLabelPipe],
  templateUrl: './invoices-page.component.html',
  styleUrl: './invoices-page.component.css'
})
export class InvoicesPageComponent implements OnInit {
  invoices: Invoice[] = [];
  isLoading = true;
  errorMessage = '';
  subscription: { nextBillingDate?: string; plan?: string; status?: string } | null = null;

  constructor(
    private subscriptionService: SubscriptionService,
    private notification: NotificationService
  ) {}

  ngOnInit(): void {
    this.loadInvoices();
    this.subscriptionService.getCurrentSubscription().subscribe({
      next: (sub) => {
        this.subscription = {
          nextBillingDate: sub.nextBillingDate,
          plan: sub.plan,
          status: sub.status
        };
      },
      error: () => {}
    });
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

  downloadingId: number | null = null;

  isDownloading(inv: Invoice): boolean {
    return this.downloadingId === inv.id;
  }

  getDownloadButtonLabel(inv: Invoice): string {
    return this.isDownloading(inv) ? 'Descargando...' : 'Descargar PDF';
  }

  downloadPdf(inv: Invoice): void {
    this.downloadingId = inv.id;
    this.subscriptionService.getInvoicePdf(inv.id).subscribe({
      next: (blob) => {
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `factura-${inv.id}.pdf`;
        a.click();
        window.URL.revokeObjectURL(url);
        this.notification.success('Descarga iniciada');
        this.downloadingId = null;
      },
      error: (err) => {
        this.notification.error(getErrorMessage(err, 'Error al descargar el PDF'));
        this.downloadingId = null;
      }
    });
  }
}
