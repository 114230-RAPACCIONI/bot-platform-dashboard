import { Component, OnInit } from '@angular/core';
import { RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AdminService, AdminPage, AdminOrganizationSummary } from '../../services/admin.service';
import { getErrorMessage } from '../../utils/error.utils';
import { NotificationService } from '../../services/notification.service';

@Component({
  selector: 'app-admin-organizations-page',
  standalone: true,
  imports: [RouterModule, CommonModule],
  template: `
    <div class="page-shell admin-page">
      <header class="page-header">
        <div>
          <h1 class="page-title">Organizaciones (Admin)</h1>
          <p class="page-subtitle">Listado global de organizaciones</p>
        </div>
        <a routerLink="/admin" class="btn btn-secondary">Volver al overview</a>
      </header>
      <div *ngIf="isLoading" class="state-loading"><p>Cargando...</p></div>
      <div *ngIf="!isLoading && errorMessage" class="state-error"><p>{{ errorMessage }}</p></div>
      <div *ngIf="!isLoading && page" class="admin-table-wrap">
        <table class="admin-table">
          <thead><tr><th>ID</th><th>Nombre</th><th>Slug</th><th>Owner ID</th></tr></thead>
          <tbody>
            <tr *ngFor="let o of page.content"><td>{{ o.id }}</td><td>{{ o.name }}</td><td>{{ o.slug }}</td><td>{{ o.ownerId }}</td></tr>
          </tbody>
        </table>
        <div class="admin-pagination" *ngIf="page.totalPages > 1">
          <button type="button" class="btn btn-secondary" [disabled]="currentPage === 0" (click)="prev()">Anterior</button>
          <span>{{ currentPage + 1 }} / {{ page.totalPages }}</span>
          <button type="button" class="btn btn-secondary" [disabled]="currentPage >= page.totalPages - 1" (click)="next()">Siguiente</button>
        </div>
      </div>
    </div>
  `
})
export class AdminOrganizationsPageComponent implements OnInit {
  page: AdminPage<AdminOrganizationSummary> | null = null;
  currentPage = 0;
  size = 20;
  isLoading = true;
  errorMessage = '';

  constructor(private adminService: AdminService, private notification: NotificationService) {}

  ngOnInit(): void { this.load(); }
  load(): void {
    this.isLoading = true;
    this.adminService.listOrganizations(this.currentPage, this.size).subscribe({
      next: (data) => { this.page = data; this.isLoading = false; },
      error: (err) => { this.errorMessage = getErrorMessage(err, 'Error'); this.notification.error(this.errorMessage); this.isLoading = false; }
    });
  }
  prev(): void { this.currentPage--; this.load(); }
  next(): void { this.currentPage++; this.load(); }
}
