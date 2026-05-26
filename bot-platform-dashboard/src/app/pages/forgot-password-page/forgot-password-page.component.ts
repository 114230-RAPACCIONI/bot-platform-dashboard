import { Component, OnInit, OnDestroy, Renderer2 } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth.service';
import { NotificationService } from '../../services/notification.service';
import { LoadingSpinnerComponent } from '../../components/common/loading-spinner/loading-spinner.component';
import { BrandLogoComponent } from '../../components/common/brand-logo/brand-logo.component';
import { getErrorMessage } from '../../utils/error.utils';

@Component({
  selector: 'app-forgot-password-page',
  standalone: true,
  imports: [RouterModule, CommonModule, ReactiveFormsModule, LoadingSpinnerComponent, BrandLogoComponent],
  templateUrl: './forgot-password-page.component.html',
  styleUrl: './forgot-password-page.component.css'
})
export class ForgotPasswordPageComponent implements OnInit, OnDestroy {
  form: FormGroup;
  errorMessage = '';
  successMessage = '';
  isLoading = false;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router,
    private renderer: Renderer2,
    private notification: NotificationService
  ) {
    this.form = this.fb.group({
      email: ['', [Validators.required, Validators.email]]
    });
  }

  ngOnInit(): void {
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
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.isLoading = true;
    this.errorMessage = '';
    this.successMessage = '';
    const email = this.form.get('email')?.value;
    this.authService.forgotPassword(email).subscribe({
      next: (res) => {
        this.successMessage = res.message || 'Si el email está registrado, recibirás un enlace para restablecer tu contraseña.';
        this.notification.success(this.successMessage);
        this.isLoading = false;
      },
      error: (err) => {
        this.errorMessage = getErrorMessage(err, 'Error al enviar el enlace');
        this.notification.error(this.errorMessage);
        this.isLoading = false;
      }
    });
  }
}
