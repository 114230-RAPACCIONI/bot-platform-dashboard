import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth.service';
import { NotificationService } from '../../services/notification.service';
import { LoadingSpinnerComponent } from '../../components/common/loading-spinner/loading-spinner.component';
import { getErrorMessage } from '../../utils/error.utils';

@Component({
  selector: 'app-settings-security',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, LoadingSpinnerComponent],
  templateUrl: './settings-security.component.html',
  styleUrl: './settings-security.component.css'
})
export class SettingsSecurityComponent {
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
