import { Component, OnInit } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AdminService, AdminPage, AdminUserSummary } from '../../services/admin.service';
import { getErrorMessage } from '../../utils/error.utils';
import { NotificationService } from '../../services/notification.service';

@Component({
  selector: 'app-admin-users-page',
  standalone: true,
  imports: [RouterModule, CommonModule, FormsModule],
  templateUrl: './admin-users-page.component.html'
})
export class AdminUsersPageComponent implements OnInit {
  page: AdminPage<AdminUserSummary> | null = null;
  currentPage = 0;
  size = 20;
  emailFilter = '';
  statusFilter = '';
  isLoading = true;
  errorMessage = '';

  constructor(
    private adminService: AdminService,
    private router: Router,
    private notification: NotificationService
  ) {}

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.isLoading = true;
    this.errorMessage = '';
    this.adminService.listUsers(this.currentPage, this.size, this.emailFilter || undefined, this.statusFilter || undefined).subscribe({
      next: (data) => {
        this.page = data;
        this.isLoading = false;
      },
      error: (err) => {
        this.errorMessage = getErrorMessage(err, 'Error al cargar usuarios');
        this.notification.error(this.errorMessage);
        this.isLoading = false;
      }
    });
  }

  search(): void {
    this.currentPage = 0;
    this.load();
  }

  goToPage(p: number): void {
    if (this.page && p >= 0 && p < this.page.totalPages) {
      this.currentPage = p;
      this.load();
    }
  }

  goToDetail(userId: number): void {
    this.router.navigate(['/admin/users', userId]);
  }
}
