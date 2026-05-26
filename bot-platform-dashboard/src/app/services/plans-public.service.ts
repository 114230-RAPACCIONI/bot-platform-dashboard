import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { RuntimeConfigService } from './runtime-config.service';

/**
 * Item de catálogo público (igual al DTO del backend).
 */
export interface PlanCatalogItem {
  id: string;
  name: string;
  price: number;
  currency: string;
  botLimit: number;
  messageLimit: number;
  featured: boolean;
  badge?: string | null;
  features: string[];
  ctaText: string;
}

/**
 * Servicio que consume el catálogo público de planes desde subscription-service.
 * Pensado exclusivamente para uso anónimo (landing): no usa el interceptor de auth.
 *
 * Si el backend no responde (caída, build local sin servicios), devuelve un fallback
 * estático para que la landing siempre tenga algo que mostrar.
 */
/**
 * Catálogo estático exportado como constante.
 * Disponible sin DI ni timing: cualquier componente puede inicializar su array
 * de planes con `FALLBACK_PLANS_CATALOG` y la pricing section nunca queda vacía.
 */
export const FALLBACK_PLANS_CATALOG: ReadonlyArray<PlanCatalogItem> = Object.freeze([
  {
    id: 'FREE', name: 'Free', price: 0, currency: 'USD',
    botLimit: 1, messageLimit: 100, featured: false, badge: null,
    features: ['1 bot', '100 mensajes/mes', 'Canal Web', 'Soporte por email'],
    ctaText: 'Comenzar gratis',
  },
  {
    id: 'STARTER', name: 'Starter', price: 29, currency: 'USD',
    botLimit: 3, messageLimit: 1000, featured: false, badge: null,
    features: ['3 bots', '1.000 mensajes/mes', 'WhatsApp + Telegram + Web', 'Analytics básico', 'Soporte estándar'],
    ctaText: 'Comenzar',
  },
  {
    id: 'PROFESSIONAL', name: 'Professional', price: 99, currency: 'USD',
    botLimit: 10, messageLimit: 10000, featured: true, badge: 'Popular',
    features: ['10 bots', '10.000 mensajes/mes', 'Todos los canales', 'Analytics avanzado', 'Webhooks + integraciones', 'Soporte prioritario'],
    ctaText: 'Comenzar',
  },
  {
    id: 'ENTERPRISE', name: 'Enterprise', price: 299, currency: 'USD',
    botLimit: -1, messageLimit: -1, featured: false, badge: null,
    features: ['Bots ilimitados', 'Mensajes ilimitados', 'SLA garantizado', 'Soporte dedicado', 'Onboarding personalizado', 'Desarrollo a medida'],
    ctaText: 'Contactar',
  },
]);

@Injectable({ providedIn: 'root' })
export class PlansPublicService {
  constructor(private http: HttpClient, private runtimeConfig: RuntimeConfigService) {}

  getCatalog(): Observable<PlanCatalogItem[]> {
    const url = `${this.runtimeConfig.apiBaseUrl}${this.runtimeConfig.apiVersionPrefix}/subscriptions/plans/catalog`;
    return this.http.get<PlanCatalogItem[]>(url).pipe(
      catchError(() => of(this.fallbackCatalog())),
    );
  }

  /** Devuelve el catálogo estático para inicializar componentes (sin DI dinámico). */
  getFallbackSync(): PlanCatalogItem[] {
    return this.fallbackCatalog();
  }

  /** Convierte el array readonly compartido en uno mutable para uso del consumer. */
  private fallbackCatalog(): PlanCatalogItem[] {
    return FALLBACK_PLANS_CATALOG.map((p) => ({ ...p, features: [...p.features] }));
  }
}
