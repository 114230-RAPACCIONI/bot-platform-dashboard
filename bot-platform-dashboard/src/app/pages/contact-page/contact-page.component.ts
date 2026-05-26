import { CommonModule } from '@angular/common';
import { Component, OnDestroy, OnInit, Renderer2 } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { BrandLogoComponent } from '../../components/common/brand-logo/brand-logo.component';

/**
 * Página de contacto: form sin backend dedicado (todavía).
 * Estrategia MVP: el "submit" abre el cliente de email del usuario con un mailto:
 * pre-rellenado. Es feo pero funciona en 100% de los entornos sin tocar API.
 * Cuando exista un endpoint `/api/v1/contact`, se cambia este handler por un POST.
 */
@Component({
  selector: 'app-contact-page',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule, BrandLogoComponent],
  templateUrl: './contact-page.component.html',
  styleUrl: './contact-page.component.css',
})
export class ContactPageComponent implements OnInit, OnDestroy {
  readonly currentYear = new Date().getFullYear();
  readonly supportEmail = 'hola@botly.app';
  submitted = false;
  form;

  constructor(private fb: FormBuilder, private renderer: Renderer2) {
    this.form = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(2)]],
      email: ['', [Validators.required, Validators.email]],
      topic: ['general', [Validators.required]],
      message: ['', [Validators.required, Validators.minLength(20)]],
    });
  }

  ngOnInit(): void {
    this.renderer.setStyle(document.body, 'background-color', '#050508');
    this.renderer.setStyle(document.body, 'color', '#ffffff');
    this.renderer.addClass(document.body, 'landing-page-active');
  }

  ngOnDestroy(): void {
    this.renderer.removeStyle(document.body, 'background-color');
    this.renderer.removeStyle(document.body, 'color');
    this.renderer.removeClass(document.body, 'landing-page-active');
  }

  invalid(field: string): boolean {
    const c = this.form.get(field);
    return !!c && c.invalid && (c.dirty || c.touched);
  }

  submit(): void {
    this.form.markAllAsTouched();
    if (this.form.invalid) return;

    const { name, email, topic, message } = this.form.value;
    const subject = `[${topic}] Consulta de ${name}`;
    const body = `Nombre: ${name}\nEmail: ${email}\nTema: ${topic}\n\n${message}`;
    const mailto = `mailto:${this.supportEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    window.location.href = mailto;
    this.submitted = true;
  }
}
