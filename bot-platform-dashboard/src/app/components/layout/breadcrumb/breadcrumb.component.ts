import { Component, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule, NavigationEnd } from '@angular/router';
import { Subject } from 'rxjs';
import { filter, takeUntil } from 'rxjs/operators';

interface BreadcrumbItem {
  label: string;
  url: string;
}

@Component({
  selector: 'app-breadcrumb',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <nav class="breadcrumb" aria-label="Navegación">
      @for (item of items; track item.url; let last = $last) {
        @if (last) {
          <span class="breadcrumb-current">{{ item.label }}</span>
        } @else {
          <a [routerLink]="item.url" class="breadcrumb-link">{{ item.label }}</a>
          <span class="breadcrumb-sep" aria-hidden="true">/</span>
        }
      }
    </nav>
  `,
  styles: [`
    .breadcrumb {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 0.25rem;
      font-size: var(--text-sm, 0.8125rem);
      color: var(--gray-500, #64748b);
    }
    .breadcrumb-link {
      color: var(--gray-500);
      text-decoration: none;
    }
    .breadcrumb-link:hover {
      color: var(--primary, #6366f1);
      text-decoration: underline;
    }
    .breadcrumb-sep {
      color: var(--gray-400, #94a3b8);
      user-select: none;
    }
    .breadcrumb-current {
      color: var(--gray-700, #334155);
      font-weight: 500;
    }
  `]
})
export class BreadcrumbComponent implements OnInit, OnDestroy {
  items: BreadcrumbItem[] = [];
  private destroy$ = new Subject<void>();

  private readonly segmentLabels: Record<string, string> = {
    'dashboard': 'Dashboard',
    'bots': 'Mis Bots',
    'new': 'Nuevo bot',
    'config': 'Configuración',
    'api-keys': 'API Keys',
    'subscription': 'Suscripción',
    'analytics': 'Analytics',
    'settings': 'Configuración',
    'account': 'Cuenta',
    'security': 'Seguridad'
  };

  constructor(private router: Router) {}

  ngOnInit(): void {
    this.buildBreadcrumbs();
    this.router.events
      .pipe(filter(e => e instanceof NavigationEnd), takeUntil(this.destroy$))
      .subscribe(() => this.buildBreadcrumbs());
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private buildBreadcrumbs(): void {
    const url = this.router.url.split('?')[0];
    const segments = url.split('/').filter(s => s);
    this.items = [];
    let path = '';
    for (let i = 0; i < segments.length; i++) {
      path += '/' + segments[i];
      const segment = segments[i];
      const label = this.segmentLabels[segment] ?? (i === segments.length - 1 && /^\d+$|^[a-zA-Z0-9-]+$/.test(segment) ? 'Detalle' : this.formatLabel(segment));
      this.items.push({ label, url: path });
    }
    if (this.items.length === 0) {
      this.items.push({ label: 'Dashboard', url: '/dashboard' });
    }
  }

  private formatLabel(segment: string): string {
    if (/^\d+$/.test(segment)) return 'Detalle';
    return segment.charAt(0).toUpperCase() + segment.slice(1).replace(/-/g, ' ');
  }
}
