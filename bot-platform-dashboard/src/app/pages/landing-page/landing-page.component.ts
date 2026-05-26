import { Component, OnInit, AfterViewInit, OnDestroy, Renderer2 } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../services/auth.service';
import { BotType } from '../../models/bot.model';
import { BotTypeLabelPipe } from '../../pipes/bot-type-label.pipe';
import { BrandLogoComponent } from '../../components/common/brand-logo/brand-logo.component';
import { DemoModalComponent } from '../../components/common/demo-modal/demo-modal.component';
import { FALLBACK_PLANS_CATALOG, PlanCatalogItem, PlansPublicService } from '../../services/plans-public.service';

/** Caso de uso despersonalizado: muestra problema + resultado, sin nombres falsos. */
interface UseCase {
  icon: 'cart' | 'calendar' | 'chat' | 'chart';
  vertical: string;
  problem: string;
  result: string;
}

interface HowItWorksStep {
  number: number;
  title: string;
  description: string;
}

interface Integration {
  id: string;
  label: string;
  status: 'available' | 'soon';
}

interface FaqItem {
  question: string;
  answer: string;
}

@Component({
  selector: 'app-landing-page',
  standalone: true,
  imports: [
    RouterModule,
    CommonModule,
    BotTypeLabelPipe,
    BrandLogoComponent,
    DemoModalComponent,
  ],
  templateUrl: './landing-page.component.html',
  styleUrl: './landing-page.component.css',
})
export class LandingPageComponent implements OnInit, AfterViewInit, OnDestroy {
  /** Texto a animar; se setea inmediatamente para que la pagina no este "vacia" si JS tarda. */
  readonly fullText = 'Crea Bots con IA para tu Negocio';
  typedText = this.fullText;
  isTyping = false;
  showDemo = false;
  /** Hamburger del nav en mobile/tablet (≤ 960px). */
  mobileNavOpen = false;
  expandedFaq: number | null = 0;
  /** Inicializado YA con el catálogo estático: la pricing section nunca queda vacía. */
  plans: PlanCatalogItem[] = FALLBACK_PLANS_CATALOG.map((p) => ({ ...p, features: [...p.features] }));
  readonly currentYear = new Date().getFullYear();
  /** Respetar reduced-motion: si el usuario lo pide, no animamos ni typing ni particulas. */
  private readonly prefersReducedMotion =
    typeof window !== 'undefined' && window.matchMedia
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false;

  private typingIntervalId: ReturnType<typeof setInterval> | null = null;
  private scrollObserver: IntersectionObserver | null = null;
  private particlesRafId: number | null = null;
  private resizeHandler: (() => void) | null = null;
  private destroyed = false;

  constructor(
    private router: Router,
    private authService: AuthService,
    private renderer: Renderer2,
    private plansService: PlansPublicService,
  ) {}

  ngOnInit(): void {
    if (this.authService.isAuthenticated()) {
      this.router.navigate(['/dashboard']);
      return;
    }
    this.renderer.setStyle(document.body, 'background-color', '#050508');
    this.renderer.setStyle(document.body, 'color', '#ffffff');
    this.renderer.addClass(document.body, 'landing-page-active');
    this.startTypingAnimation();
    this.loadPlans();
  }

  ngOnDestroy(): void {
    this.destroyed = true;
    if (this.typingIntervalId !== null) {
      clearInterval(this.typingIntervalId);
      this.typingIntervalId = null;
    }
    if (this.scrollObserver) {
      this.scrollObserver.disconnect();
      this.scrollObserver = null;
    }
    if (this.particlesRafId !== null) {
      cancelAnimationFrame(this.particlesRafId);
      this.particlesRafId = null;
    }
    if (this.resizeHandler) {
      window.removeEventListener('resize', this.resizeHandler);
      this.resizeHandler = null;
    }
    this.renderer.removeStyle(document.body, 'background-color');
    this.renderer.removeStyle(document.body, 'color');
    this.renderer.removeClass(document.body, 'landing-page-active');
  }

  ngAfterViewInit(): void {
    this.initScrollAnimations();
    if (!this.prefersReducedMotion) {
      this.createParticles();
    }
  }

  /**
   * Typing no bloqueante: el texto completo ya esta seteado en `typedText`.
   * Si el usuario no prefiere reduced-motion, simulamos un effect "type-in"
   * recortando el string y volviendolo a crecer. Si JS muere, no pasa nada:
   * el usuario ya ve el titulo completo.
   */
  private startTypingAnimation(): void {
    if (this.prefersReducedMotion) {
      this.isTyping = false;
      return;
    }
    this.typedText = '';
    this.isTyping = true;
    let index = 0;
    this.typingIntervalId = setInterval(() => {
      if (this.destroyed) return;
      if (index < this.fullText.length) {
        this.typedText += this.fullText.charAt(index);
        index++;
      } else {
        if (this.typingIntervalId !== null) {
          clearInterval(this.typingIntervalId);
          this.typingIntervalId = null;
        }
        this.isTyping = false;
      }
    }, 80);
  }

  private initScrollAnimations(): void {
    const targets = Array.from(document.querySelectorAll<HTMLElement>('.animate-on-scroll'));
    if (this.prefersReducedMotion || typeof IntersectionObserver === 'undefined') {
      targets.forEach((el) => el.classList.add('animate-in'));
      return;
    }
    const observerOptions = { threshold: 0.05, rootMargin: '0px 0px -40px 0px' };
    this.scrollObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) entry.target.classList.add('animate-in');
      });
    }, observerOptions);
    targets.forEach((el) => this.scrollObserver!.observe(el));
    // Red de seguridad: si despues de 1.5s un elemento no entro en viewport pero la
    // pagina hizo scroll mas alla de el, lo forzamos visible. Tambien fuerza todo
    // visible despues de 4s sin importar nada — evita títulos opacos en cualquier escenario.
    setTimeout(() => targets.forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight) el.classList.add('animate-in');
    }), 1500);
    setTimeout(() => targets.forEach((el) => el.classList.add('animate-in')), 4000);
  }

  private createParticles(): void {
    const canvas = document.getElementById('particles-canvas') as HTMLCanvasElement | null;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    const particles: Array<{ x: number; y: number; vx: number; vy: number; size: number }> = [];
    for (let i = 0; i < 50; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * 0.5,
        vy: (Math.random() - 0.5) * 0.5,
        size: Math.random() * 2 + 1,
      });
    }
    const animate = () => {
      if (this.destroyed) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach((p, i) => {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
        if (p.y < 0 || p.y > canvas.height) p.vy *= -1;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(99, 102, 241, 0.5)';
        ctx.fill();
        particles.slice(i + 1).forEach((o) => {
          const dx = p.x - o.x;
          const dy = p.y - o.y;
          const d = Math.sqrt(dx * dx + dy * dy);
          if (d < 120) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(o.x, o.y);
            ctx.strokeStyle = `rgba(99, 102, 241, ${0.2 * (1 - d / 120)})`;
            ctx.lineWidth = 0.5;
            ctx.stroke();
          }
        });
      });
      this.particlesRafId = requestAnimationFrame(animate);
    };
    this.particlesRafId = requestAnimationFrame(animate);
    this.resizeHandler = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', this.resizeHandler);
  }

  private loadPlans(): void {
    // El constructor ya inicializo `plans` con el fallback sincronico.
    // Si el backend responde, sobrescribimos con datos frescos; si no, mantenemos fallback.
    this.plansService.getCatalog().subscribe({
      next: (catalog) => {
        if (catalog && catalog.length > 0) this.plans = catalog;
      },
    });
  }

  goToRegister(plan?: string): void {
    if (plan) {
      this.router.navigate(['/register'], { queryParams: { plan } });
    } else {
      this.router.navigate(['/register']);
    }
  }

  goToLogin(): void {
    this.router.navigate(['/login']);
  }

  openDemo(): void {
    this.showDemo = true;
  }

  closeDemo(): void {
    this.showDemo = false;
  }

  scrollToSection(sectionId: string): void {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({
        behavior: this.prefersReducedMotion ? 'auto' : 'smooth',
        block: 'start',
      });
    }
    this.mobileNavOpen = false;
  }

  toggleMobileNav(): void {
    this.mobileNavOpen = !this.mobileNavOpen;
  }

  toggleFaq(index: number): void {
    this.expandedFaq = this.expandedFaq === index ? null : index;
  }

  /** Devuelve el limite "humano": "Ilimitado" para -1, sino el numero formateado. */
  formatLimit(value: number, suffix: string): string {
    if (value < 0) return 'Ilimitado';
    return value.toLocaleString('es-AR') + ' ' + suffix;
  }

  /** Mismo enum de bots que el dashboard; label en español viene del pipe. */
  readonly botTypes = [
    { type: BotType.SALES, name: BotType.SALES, description: 'Aumenta tus ventas con un asistente inteligente que entiende a tus clientes', features: ['IA conversacional', 'Generación de leads', 'Análisis predictivo'] },
    { type: BotType.CUSTOMER_SERVICE, name: BotType.CUSTOMER_SERVICE, description: 'Atención 24/7 sin límites con respuestas instantáneas y precisas', features: ['Multicanal', 'Resolución automática', 'Satisfacción garantizada'] },
    { type: BotType.COLLECTIONS, name: BotType.COLLECTIONS, description: 'Gestiona cobranzas de forma automática con tacto y eficiencia', features: ['Recordatorios inteligentes', 'Negociación automática', 'Seguimiento continuo'] },
    { type: BotType.APPOINTMENTS, name: BotType.APPOINTMENTS, description: 'Agenda turnos sin esfuerzo, optimizando tu disponibilidad', features: ['Sincronización', 'Recordatorios', 'Reagendamiento'] },
    { type: BotType.TECH_SUPPORT, name: BotType.TECH_SUPPORT, description: 'Resuelve problemas técnicos al instante con conocimiento experto', features: ['Diagnóstico IA', 'Soluciones rápidas', 'Base de conocimientos'] },
  ];

  /** Beneficios concretos y verificables. Reemplaza stats inventadas. */
  readonly valueProps = [
    { label: 'Setup en minutos', detail: 'Sin código, sin equipo técnico' },
    { label: 'Multi-canal', detail: 'WhatsApp · Telegram · Web' },
    { label: 'Multi-tenant', detail: 'Organizaciones y roles incluidos' },
  ];

  /** Casos de uso despersonalizados: vertical + problema + resultado esperable. */
  readonly useCases: UseCase[] = [
    {
      icon: 'cart',
      vertical: 'E-commerce',
      problem: 'Responder a cada cliente que pregunta por stock, precio y envíos satura al equipo.',
      result: 'El bot resuelve consultas frecuentes y deja un humano sólo para casos complejos.',
    },
    {
      icon: 'calendar',
      vertical: 'Salud y servicios',
      problem: 'Agendar y reagendar turnos por WhatsApp consume horas todos los días.',
      result: 'El bot toma turnos 24/7, manda recordatorios y libera al personal para tareas reales.',
    },
    {
      icon: 'chat',
      vertical: 'Atención al cliente',
      problem: 'El 60-80% de los tickets son preguntas repetidas sobre cómo usar el producto.',
      result: 'El bot responde con tu base de conocimiento y deriva al humano cuando hace falta.',
    },
    {
      icon: 'chart',
      vertical: 'Ventas B2B',
      problem: 'Los leads del formulario tardan horas en ser contactados; muchos se enfrían.',
      result: 'El bot califica al lead apenas llega y crea la oportunidad en tu CRM.',
    },
  ];

  readonly howItWorksSteps: HowItWorksStep[] = [
    {
      number: 1,
      title: 'Creá tu bot en el editor',
      description: 'Elegí el tipo de bot, definí su tono y subí tu base de conocimiento (PDFs, FAQs, links).',
    },
    {
      number: 2,
      title: 'Conectalo a tus canales',
      description: 'Activá WhatsApp Business, Telegram o el widget Web con unos clicks. Sin código.',
    },
    {
      number: 3,
      title: 'Monitorá y mejorá',
      description: 'Revisá conversaciones reales, ajustá respuestas, mirá métricas y exportá datos cuando quieras.',
    },
  ];

  readonly integrations: Integration[] = [
    { id: 'whatsapp', label: 'WhatsApp Business', status: 'available' },
    { id: 'telegram', label: 'Telegram', status: 'available' },
    { id: 'web', label: 'Widget Web', status: 'available' },
    { id: 'webhooks', label: 'Webhooks', status: 'available' },
    { id: 'api', label: 'REST API + API Keys', status: 'available' },
    { id: 'mercadopago', label: 'MercadoPago', status: 'available' },
    { id: 'instagram', label: 'Instagram DM', status: 'soon' },
    { id: 'email', label: 'Email', status: 'soon' },
  ];

  readonly faqs: FaqItem[] = [
    {
      question: '¿Necesito saber programar para usar la plataforma?',
      answer: 'No. Toda la creación y configuración de bots se hace desde el editor visual. Las integraciones técnicas (webhooks, API keys, etc.) están disponibles si las necesitás, pero no son obligatorias.',
    },
    {
      question: '¿Puedo probar la plataforma sin pagar?',
      answer: 'Sí. El plan Free incluye 1 bot y 100 mensajes por mes, sin tarjeta de crédito. Podés crear tu cuenta y empezar a probar en minutos.',
    },
    {
      question: '¿Qué pasa si supero el límite de mensajes de mi plan?',
      answer: 'Te avisamos antes de llegar al límite. Si lo superás, los mensajes adicionales se pausan hasta el próximo ciclo, o podés cambiar de plan en cualquier momento desde Suscripción.',
    },
    {
      question: '¿Los datos de mis clientes son privados?',
      answer: 'Sí. Cada organización opera en su propio espacio aislado (multi-tenant). El equipo de la plataforma no accede a tus conversaciones salvo para soporte que vos solicites explícitamente.',
    },
    {
      question: '¿Puedo exportar mis datos o darme de baja?',
      answer: 'Sí. Desde Configuración podés exportar tus datos en JSON o solicitar la eliminación de tu cuenta cuando quieras (cumplimiento básico GDPR).',
    },
    {
      question: '¿Qué métodos de pago aceptan?',
      answer: 'Hoy procesamos pagos a través de MercadoPago (tarjetas, transferencia y otros métodos según país). Si necesitás factura empresarial o transferencia directa, contactanos.',
    },
  ];
}
