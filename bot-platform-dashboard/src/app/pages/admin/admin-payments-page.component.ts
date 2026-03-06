import { Component, OnInit } from '@angular/core';
import { RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AdminService, PaymentStatusResponse } from '../../services/admin.service';
import { getErrorMessage } from '../../utils/error.utils';
import { NotificationService } from '../../services/notification.service';

@Component({
  selector: 'app-admin-payments-page',
  standalone: true,
  imports: [RouterModule, CommonModule],
  template: `
    <div class="page-shell admin-page">
      <header class="page-header"><div><h1 class="page-title">Pagos (Admin)</h1><p class="page-subtitle">Estado del servicio de pagos (Mercado Pago)</p></div><a routerLink="/admin" class="btn btn-secondary">Volver al overview</a></header>
      <div *ngIf="isLoading" class="state-loading"><p>Cargando...</p></div>
      <div *ngIf="!isLoading && status" class="admin-detail-section">
        <p><strong>Configurado:</strong> {{ status.configured ? 'Sí' : 'No' }}</p>
      </div>
    </div>
  `
})
export class AdminPaymentsPageComponent implements OnInit {
  status: PaymentStatusResponse | null = null;
  isLoading = true;

  constructor(private adminService: AdminService, private notification: NotificationService) {}

  ngOnInit(): void {
    this.adminService.getPaymentStatus().subscribe({
      next: (data) => { this.status = data; this.isLoading = false; },
      error: (err) => { this.notification.error(getErrorMessage(err, 'Error')); this.isLoading = false; }
    });
  }
}
