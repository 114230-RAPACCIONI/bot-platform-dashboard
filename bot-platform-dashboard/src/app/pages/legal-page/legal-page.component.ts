import { CommonModule } from '@angular/common';
import { Component, Input, OnDestroy, OnInit, Renderer2 } from '@angular/core';
import { RouterModule } from '@angular/router';
import { BrandLogoComponent } from '../../components/common/brand-logo/brand-logo.component';

/**
 * Página legal genérica (Términos / Privacidad).
 * Mantiene el contenido estático en arrays para que no haga falta tocar HTML
 * para iterar copy. Es un MVP funcional: cumple "tener la sección" sin pretender
 * ser asesoría legal — se debe revisar con abogado antes de producción real.
 */
@Component({
  selector: 'app-legal-page',
  standalone: true,
  imports: [CommonModule, RouterModule, BrandLogoComponent],
  templateUrl: './legal-page.component.html',
  styleUrl: './legal-page.component.css',
})
export class LegalPageComponent implements OnInit, OnDestroy {
  @Input() variant: 'terms' | 'privacy' = 'terms';

  readonly currentYear = new Date().getFullYear();
  readonly lastUpdated = 'Mayo 2026';

  constructor(private renderer: Renderer2) {}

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

  get title(): string {
    return this.variant === 'terms' ? 'Términos y Condiciones' : 'Política de Privacidad';
  }

  get sections(): Array<{ heading: string; body: string[] }> {
    return this.variant === 'terms' ? this.termsSections : this.privacySections;
  }

  private readonly termsSections = [
    {
      heading: '1. Aceptación de los términos',
      body: [
        'Al crear una cuenta y usar Botly aceptás estos Términos. Si no estás de acuerdo, no uses el servicio.',
        'Podemos actualizar estos Términos. Te notificaremos por email o desde el dashboard ante cambios significativos.',
      ],
    },
    {
      heading: '2. Cuenta y responsabilidades',
      body: [
        'Sos responsable de mantener seguras tus credenciales y de toda actividad que ocurra bajo tu cuenta.',
        'Debés tener al menos 18 años o capacidad legal para contratar en tu jurisdicción.',
      ],
    },
    {
      heading: '3. Uso aceptable',
      body: [
        'No podés usar la plataforma para enviar spam, contenido ilegal, hostigamiento, suplantación de identidad ni infraestructura para fraude.',
        'No podés intentar saltar los límites técnicos del plan ni acceder a datos de otros usuarios.',
      ],
    },
    {
      heading: '4. Planes, pagos y cancelación',
      body: [
        'Los precios se muestran en USD. El cobro real puede convertirse a tu moneda local según tu medio de pago.',
        'Las suscripciones se renuevan automáticamente al final de cada ciclo, salvo que cancelés desde Suscripción antes de la próxima fecha de cobro.',
        'No hay reintegros por períodos parciales ya consumidos, salvo que la ley aplicable lo exija.',
      ],
    },
    {
      heading: '5. Limitación de responsabilidad',
      body: [
        'Botly se ofrece "tal cual". No garantizamos disponibilidad ininterrumpida ni que el servicio cumpla un fin específico.',
        'No somos responsables por daños indirectos, lucro cesante o pérdida de datos derivados del uso del servicio.',
      ],
    },
    {
      heading: '6. Terminación',
      body: [
        'Podemos suspender o cerrar cuentas que violen estos Términos. Podés cerrar tu cuenta en cualquier momento desde Configuración.',
      ],
    },
    {
      heading: '7. Contacto',
      body: [
        'Cualquier consulta sobre estos Términos puede dirigirse al equipo a través de la página de Contacto.',
      ],
    },
  ];

  private readonly privacySections = [
    {
      heading: '1. Datos que recopilamos',
      body: [
        'Datos de cuenta: email, nombre y contraseña (almacenada con BCrypt; no la vemos).',
        'Datos de uso: bots creados, mensajes procesados, llamadas a la API, IPs y metadatos de sesión.',
        'Datos que vos cargás: contenido para entrenar bots (PDFs, FAQs), conversaciones procesadas por tus bots.',
      ],
    },
    {
      heading: '2. Cómo usamos los datos',
      body: [
        'Operar el servicio (procesar mensajes, facturar, dar soporte).',
        'Mejorar la plataforma (métricas agregadas, detección de abuso).',
        'Comunicarnos con vos sobre tu cuenta y novedades importantes.',
      ],
    },
    {
      heading: '3. Aislamiento multi-tenant',
      body: [
        'Cada organización opera en un espacio aislado lógicamente. El equipo de la plataforma no accede a conversaciones de tus clientes salvo que vos lo autorices explícitamente para soporte.',
      ],
    },
    {
      heading: '4. Servicios de terceros',
      body: [
        'OpenAI: procesa los mensajes para generar respuestas con IA. Aplican sus políticas de retención.',
        'MercadoPago: procesa los pagos. No almacenamos datos de tarjetas en nuestros servidores.',
        'Meta (WhatsApp Business) y Telegram: si conectás esos canales, se aplican también sus términos.',
      ],
    },
    {
      heading: '5. Tus derechos',
      body: [
        'Acceso y portabilidad: podés exportar tus datos en formato JSON desde Configuración.',
        'Eliminación: podés borrar tu cuenta. Los datos se eliminan en un plazo razonable salvo los que debamos retener por ley fiscal.',
        'Rectificación: actualizá tus datos personales en Configuración cuando quieras.',
      ],
    },
    {
      heading: '6. Cookies',
      body: [
        'Usamos cookies funcionales para mantener la sesión iniciada. No usamos cookies de tracking publicitario.',
      ],
    },
    {
      heading: '7. Seguridad',
      body: [
        'JWT firmado con HS256, contraseñas con BCrypt, comunicaciones bajo HTTPS en producción, logging estructurado y aislamiento por tenant.',
        'Aun así, ningún sistema es 100% seguro. Te avisaremos si detectamos un incidente que comprometa tus datos.',
      ],
    },
    {
      heading: '8. Cambios y contacto',
      body: [
        'Si cambiamos esta política, lo informaremos en el dashboard. Para consultas, usá la página de Contacto.',
      ],
    },
  ];
}
