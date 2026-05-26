import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';

/**
 * Logo de marca unificado para landing, auth y futura navegación pública.
 * Mantener una sola fuente: si cambia el branding, solo se toca acá.
 */
@Component({
  selector: 'app-brand-logo',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './brand-logo.component.html',
  styleUrl: './brand-logo.component.css',
})
export class BrandLogoComponent {
  @Input() size: 'sm' | 'md' | 'lg' = 'md';
  @Input() variant: 'light' | 'dark' = 'light';
  @Input() showText = true;
}
