import { Component, OnInit, OnDestroy, Renderer2 } from '@angular/core';
import { Router, RouterModule, ActivatedRoute } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth.service';
import { NotificationService } from '../../services/notification.service';
import { LoadingSpinnerComponent } from '../../components/common/loading-spinner/loading-spinner.component';
import { PasswordInputComponent } from '../../components/common/password-input/password-input.component';
import { BrandLogoComponent } from '../../components/common/brand-logo/brand-logo.component';
import { getErrorMessage } from '../../utils/error.utils';

@Component({
  selector: 'app-reset-password-page',
  standalone: true,
  imports: [RouterModule, CommonModule, ReactiveFormsModule, LoadingSpinnerComponent, PasswordInputComponent, BrandLogoComponent],
  templateUrl: './reset-password-page.component.html',
  styleUrl: './reset-password-page.component.css'
})
export class ResetPasswordPageComponent implements OnInit, OnDestroy {
  form: FormGroup;
  errorMessage = '';
  isLoading = false;
  token = '';

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router,
    private route: ActivatedRoute,
    private renderer: Renderer2,
    private notification: NotificationService
  ) {
    this.form = this.fb.group({
      newPassword: ['', [Validators.required, Validators.minLength(8)]],
      confirmPassword: ['', [Validators.required]]
    });
  }

  ngOnInit(): void {
    this.token = this.route.snapshot.queryParamMap.get('token') || '';
    if (!this.token) {
      this.errorMessage = 'Falta el token. Usá el enlace que te enviamos por email.';
    }
    this.renderer.setStyle(document.body, 'background-color', '#050508');
    this.renderer.setStyle(document.body, 'color', '#ffffff');
    this.renderer.addClass(document.body, 'auth-page-active');
  }

  ngOnDestroy(): void {
    this.renderer.removeStyle(document.body, 'background-color');
    this.renderer.removeStyle(document.body, 'color');
    this.renderer.removeClass(document.body, 'auth-page-active');
  }

  onSubmit(): void {
    if (this.form.invalid || !this.token) {
      this.form.markAllAsTouched();
      return;
    }
    const { newPassword, confirmPassword } = this.form.value;
    if (newPassword !== confirmPassword) {
      this.errorMessage = 'Las contraseñas no coinciden';
      return;
    }
    this.isLoading = true;
    this.errorMessage = '';
    this.authService.resetPassword(this.token, newPassword, confirmPassword).subscribe({
      next: () => {
        this.notification.success('Contraseña actualizada. Ya podés iniciar sesión.');
        this.router.navigate(['/login']);
      },
      error: (err) => {
        this.errorMessage = getErrorMessage(err, 'Error al restablecer la contraseña');
        this.notification.error(this.errorMessage);
        this.isLoading = false;
      }
    });
  }
}
