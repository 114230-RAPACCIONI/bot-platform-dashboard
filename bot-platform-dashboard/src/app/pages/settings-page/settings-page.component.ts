import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth.service';
import { NotificationService } from '../../services/notification.service';
import { LoadingSpinnerComponent } from '../../components/common/loading-spinner/loading-spinner.component';
import { getErrorMessage } from '../../utils/error.utils';
import { AuthResponse } from '../../models/user.model';

@Component({
  selector: 'app-settings-page',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, LoadingSpinnerComponent],
  templateUrl: './settings-page.component.html',
  styleUrl: './settings-page.component.css'
})
export class SettingsPageComponent implements OnInit {
  user: AuthResponse | null = null;
  isLoadingUser = true;
  userError = '';
  resendLoading = false;
  changePasswordForm: FormGroup;
  changePasswordError = '';
  changePasswordLoading = false;

  constructor(
    private authService: AuthService,
    private notification: NotificationService,
    private fb: FormBuilder
  ) {
    this.changePasswordForm = this.fb.group({
      currentPassword: ['', [Validators.required]],
      newPassword: ['', [Validators.required, Validators.minLength(8)]],
      confirmPassword: ['', [Validators.required]]
    });
  }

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

  onSubmitChangePassword(): void {
    if (this.changePasswordForm.invalid) {
      this.changePasswordForm.markAllAsTouched();
      return;
    }
    const { currentPassword, newPassword, confirmPassword } = this.changePasswordForm.value;
    if (newPassword !== confirmPassword) {
      this.changePasswordError = 'Las contraseñas nuevas no coinciden';
      return;
    }
    this.changePasswordError = '';
    this.changePasswordLoading = true;
    this.authService.changePassword(currentPassword, newPassword).subscribe({
      next: () => {
        this.notification.success('Contraseña actualizada correctamente.');
        this.changePasswordForm.reset();
        this.changePasswordLoading = false;
      },
      error: (err) => {
        this.changePasswordError = getErrorMessage(err, 'Error al cambiar la contraseña');
        this.changePasswordLoading = false;
      }
    });
  }
}
