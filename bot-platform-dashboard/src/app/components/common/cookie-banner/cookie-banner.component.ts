import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { RouterModule } from '@angular/router';

const STORAGE_KEY = 'cookie-consent-v1';

/**
 * Banner de consentimiento de cookies minimalista.
 * Aparece una sola vez por dispositivo: el valor queda en localStorage.
 * No bloquea el resto de la página, no usa cookies de tracking ni de marketing.
 * Cumple el requisito mínimo de "avisar al usuario" para mercados con GDPR/LOPD.
 */
@Component({
  selector: 'app-cookie-banner',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './cookie-banner.component.html',
  styleUrl: './cookie-banner.component.css',
})
export class CookieBannerComponent implements OnInit {
  visible = false;

  ngOnInit(): void {
    if (typeof localStorage === 'undefined') return;
    if (!localStorage.getItem(STORAGE_KEY)) {
      this.visible = true;
    }
  }

  accept(): void {
    this.persist('accepted');
  }

  dismiss(): void {
    this.persist('dismissed');
  }

  private persist(value: 'accepted' | 'dismissed'): void {
    try {
      localStorage.setItem(STORAGE_KEY, value);
    } catch {
      // localStorage puede estar bloqueado por el usuario; el banner se vuelve a mostrar la próxima visita.
    }
    this.visible = false;
  }
}
