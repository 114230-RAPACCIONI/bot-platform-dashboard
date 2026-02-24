import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../services/auth.service';
import { NotificationService } from '../../services/notification.service';
import { LoadingSpinnerComponent } from '../../components/common/loading-spinner/loading-spinner.component';
import { getErrorMessage } from '../../utils/error.utils';
import { AuthResponse } from '../../models/user.model';

@Component({
  selector: 'app-settings-account',
  standalone: true,
  imports: [CommonModule, LoadingSpinnerComponent],
  templateUrl: './settings-account.component.html',
  styleUrl: './settings-account.component.css'
})
export class SettingsAccountComponent implements OnInit {
  user: AuthResponse | null = null;
  isLoadingUser = true;
  userError = '';
  resendLoading = false;

  constructor(
    private authService: AuthService,
    private notification: NotificationService
  ) {}

  ngOnInit(): void {
    this.loadUser();
  }

  loadUser(): void {
    this.isLoadingUser = true;
    this.userError = '';
    this.authService.getCurrentUser().subscribe({
      next: (u) => {
        this.user = u;
        this.isLoadingUser = false;
      },
      error: (err) => {
        this.userError = getErrorMessage(err, 'Error al cargar los datos');
        this.isLoadingUser = false;
      }
    });
  }

  get emailVerified(): boolean {
    return this.user?.emailVerified ?? false;
  }

  resendVerification(): void {
    if (!this.user?.email) return;
    this.resendLoading = true;
    this.authService.resendVerification(this.user.email).subscribe({
      next: () => {
        this.notification.success('Se reenvió el email de verificación a tu correo.');
        this.resendLoading = false;
      },
      error: (err) => {
        this.notification.error(getErrorMessage(err, 'Error al reenviar el email'));
        this.resendLoading = false;
      }
    });
  }
}
