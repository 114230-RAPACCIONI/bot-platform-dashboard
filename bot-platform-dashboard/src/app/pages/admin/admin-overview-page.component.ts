import { Component, OnInit } from '@angular/core';
import { RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AdminService, AdminOverview } from '../../services/admin.service';
import { getErrorMessage } from '../../utils/error.utils';
import { NotificationService } from '../../services/notification.service';

@Component({
  selector: 'app-admin-overview-page',
  standalone: true,
  imports: [RouterModule, CommonModule],
  templateUrl: './admin-overview-page.component.html',
  styleUrl: './admin-overview-page.component.css'
})
export class AdminOverviewPageComponent implements OnInit {
  overview: AdminOverview | null = null;
  healthStatus = '';
  isLoading = true;
  errorMessage = '';

  constructor(
    private adminService: AdminService,
    private notification: NotificationService
  ) {}

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.isLoading = true;
    this.errorMessage = '';
    this.adminService.getOverview().subscribe({
      next: (data) => {
        this.overview = data;
        this.isLoading = false;
      },
      error: (err) => {
        this.errorMessage = getErrorMessage(err, 'Error al cargar overview');
        this.notification.error(this.errorMessage);
        this.isLoading = false;
      }
    });
    this.adminService.getHealth().subscribe({
      next: (h) => { this.healthStatus = h?.status === 'UP' ? 'UP' : (h?.status || '—'); },
      error: () => { this.healthStatus = '—'; }
    });
  }
}
