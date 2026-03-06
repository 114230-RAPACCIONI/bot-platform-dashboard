import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AdminService, AdminUserDetail } from '../../services/admin.service';
import { getErrorMessage } from '../../utils/error.utils';
import { NotificationService } from '../../services/notification.service';

@Component({
  selector: 'app-admin-user-detail-page',
  standalone: true,
  imports: [RouterModule, CommonModule, FormsModule],
  templateUrl: './admin-user-detail-page.component.html'
})
export class AdminUserDetailPageComponent implements OnInit {
  user: AdminUserDetail | null = null;
  userId: number | null = null;
  isLoading = true;
  errorMessage = '';
  newStatus = '';
  newPassword = '';
  actionLoading = false;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private adminService: AdminService,
    private notification: NotificationService
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.userId = +id;
      this.load();
    }
  }

  load(): void {
    if (!this.userId) return;
    this.isLoading = true;
    this.adminService.getUserDetail(this.userId).subscribe({
      next: (data) => {
        this.user = data;
        this.newStatus = data.status || '';
        this.isLoading = false;
      },
      error: (err) => {
        this.errorMessage = getErrorMessage(err, 'Error al cargar usuario');
        this.notification.error(this.errorMessage);
        this.isLoading = false;
      }
    });
  }

  setStatus(): void {
    if (!this.userId || !this.newStatus) return;
    this.actionLoading = true;
    this.adminService.setUserStatus(this.userId, this.newStatus).subscribe({
      next: () => {
        this.notification.success('Estado actualizado');
        this.load();
        this.actionLoading = false;
      },
      error: (err) => {
        this.notification.error(getErrorMessage(err, 'Error al cambiar estado'));
        this.actionLoading = false;
      }
    });
  }

  verifyEmail(): void {
    if (!this.userId) return;
    this.actionLoading = true;
    this.adminService.verifyUserEmail(this.userId).subscribe({
      next: () => {
        this.notification.success('Email marcado como verificado');
        this.load();
        this.actionLoading = false;
      },
      error: (err) => {
        this.notification.error(getErrorMessage(err, 'Error'));
        this.actionLoading = false;
      }
    });
  }

  resetPassword(): void {
    if (!this.userId || !this.newPassword || this.newPassword.length < 6) {
      this.notification.warning('La contraseña debe tener al menos 6 caracteres');
      return;
    }
    this.actionLoading = true;
    this.adminService.resetUserPassword(this.userId, this.newPassword).subscribe({
      next: () => {
        this.notification.success('Contraseña actualizada');
        this.newPassword = '';
        this.actionLoading = false;
      },
      error: (err) => {
        this.notification.error(getErrorMessage(err, 'Error'));
        this.actionLoading = false;
      }
    });
  }
}
