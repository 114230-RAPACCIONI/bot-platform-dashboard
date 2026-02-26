import { Component, OnInit, AfterViewInit, OnDestroy, Renderer2 } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../services/auth.service';
import { BotType } from '../../models/bot.model';
import { SubscriptionPlan } from '../../models/subscription.model';
import { BotTypeLabelPipe } from '../../pipes/bot-type-label.pipe';
import { PlanLabelPipe } from '../../pipes/plan-label.pipe';

@Component({
  selector: 'app-landing-page',
  standalone: true,
  imports: [RouterModule, CommonModule, BotTypeLabelPipe, PlanLabelPipe],
  templateUrl: './landing-page.component.html',
  styleUrl: './landing-page.component.css'
})
export class LandingPageComponent implements OnInit, AfterViewInit, OnDestroy {
  typedText: string = '';
  fullText: string = 'Crea Bots con IA para tu Negocio';
  isTyping: boolean = true;
  showDemo: boolean = false;

  constructor(
    private router: Router,
    private authService: AuthService,
    private renderer: Renderer2
  ) {}

  ngOnInit(): void {
    if (this.authService.isAuthenticated()) {
      this.router.navigate(['/dashboard']);
    }
    this.renderer.setStyle(document.body, 'background-color', '#050508');
    this.renderer.setStyle(document.body, 'color', '#ffffff');
    this.renderer.addClass(document.body, 'landing-page-active');
    this.startTypingAnimation();
  }

  ngOnDestroy(): void {
    this.renderer.removeStyle(document.body, 'background-color');
    this.renderer.removeStyle(document.body, 'color');
    this.renderer.removeClass(document.body, 'landing-page-active');
  }

  ngAfterViewInit(): void {
    this.initScrollAnimations();
    this.createParticles();
  }

  startTypingAnimation(): void {
    let index = 0;
    const typingInterval = setInterval(() => {
      if (index < this.fullText.length) {
        this.typedText += this.fullText.charAt(index);
        index++;
      } else {
        clearInterval(typingInterval);
        this.isTyping = false;
      }
    }, 100);
  }

  initScrollAnimations(): void {
    const observerOptions = { threshold: 0.1, rootMargin: '0px 0px -100px 0px' };
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) entry.target.classList.add('animate-in');
      });
    }, observerOptions);
    document.querySelectorAll('.animate-on-scroll').forEach(el => observer.observe(el));
  }

  createParticles(): void {
    const canvas = document.getElementById('particles-canvas') as HTMLCanvasElement;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    const particles: Array<{x: number, y: number, vx: number, vy: number, size: number}> = [];
    for (let i = 0; i < 50; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * 0.5,
        vy: (Math.random() - 0.5) * 0.5,
        size: Math.random() * 2 + 1
      });
    }
    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach((p, i) => {
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
        if (p.y < 0 || p.y > canvas.height) p.vy *= -1;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(99, 102, 241, 0.5)';
        ctx.fill();
        particles.slice(i + 1).forEach(o => {
          const dx = p.x - o.x, dy = p.y - o.y, d = Math.sqrt(dx * dx + dy * dy);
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
      requestAnimationFrame(animate);
    };
    animate();
    window.addEventListener('resize', () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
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

  toggleDemo(): void {
    this.showDemo = !this.showDemo;
  }

  scrollToSection(sectionId: string): void {
    const element = document.getElementById(sectionId);
    if (element) element.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  /** Tipos de bot: mismo enum que el backend/dashboard, con nombre en español vía pipe en template. */
  botTypes = [
    { type: BotType.SALES, name: BotType.SALES, description: 'Aumenta tus ventas con un asistente inteligente que entiende a tus clientes', features: ['IA conversacional', 'Generación de leads', 'Análisis predictivo'] },
    { type: BotType.CUSTOMER_SERVICE, name: BotType.CUSTOMER_SERVICE, description: 'Atención 24/7 sin límites con respuestas instantáneas y precisas', features: ['Multicanal', 'Resolución automática', 'Satisfacción garantizada'] },
    { type: BotType.COLLECTIONS, name: BotType.COLLECTIONS, description: 'Gestiona cobranzas de forma automática con tacto y eficiencia', features: ['Recordatorios inteligentes', 'Negociación automática', 'Seguimiento continuo'] },
    { type: BotType.APPOINTMENTS, name: BotType.APPOINTMENTS, description: 'Agenda turnos sin esfuerzo, optimizando tu disponibilidad', features: ['Sincronización', 'Recordatorios', 'Reagendamiento'] },
    { type: BotType.TECH_SUPPORT, name: BotType.TECH_SUPPORT, description: 'Resuelve problemas técnicos al instante con conocimiento experto', features: ['Diagnóstico IA', 'Soluciones rápidas', 'Base de conocimientos'] },
  ];

  /** Planes: mismo enum que el backend, nombre en español vía pipe en template. */
  plans = [
    { name: SubscriptionPlan.FREE, price: '0', badge: null, featured: false, features: ['1 Bot', '100 mensajes/mes', 'Integraciones básicas', 'Soporte básico', 'Acceso API'], buttonText: 'Comenzar gratis' },
    { name: SubscriptionPlan.STARTER, price: '29', badge: null, featured: false, features: ['3 Bots', '1.000 mensajes/mes', 'Integraciones básicas', 'Soporte estándar', 'Analytics básico'], buttonText: 'Comenzar' },
    { name: SubscriptionPlan.PROFESSIONAL, price: '99', badge: 'Popular', featured: true, features: ['10 Bots', '10.000 mensajes/mes', 'Todas las integraciones', 'Soporte prioritario', 'Analytics avanzado', 'Entrenamiento personalizado'], buttonText: 'Comenzar' },
    { name: SubscriptionPlan.ENTERPRISE, price: '299', badge: null, featured: false, features: ['Bots ilimitados', 'Mensajes ilimitados', 'Todas + White-label', 'Soporte dedicado', 'Analytics enterprise', 'Desarrollo a medida'], buttonText: 'Contactar' },
  ];

  testimonials = [
    { icon: 'briefcase', text: 'Redujimos el tiempo de respuesta a clientes en un 80% y aumentamos las ventas en un 35% con nuestro bot de ventas.', name: 'María González', role: 'CEO, TechSolutions' },
    { icon: 'chart', text: 'Nuestro bot de turnos gestiona más de 500 citas diarias automáticamente, liberando a nuestro personal para tareas más importantes.', name: 'Dr. Carlos Martínez', role: 'Director, Clínica Salud' },
    { icon: 'message', text: 'La atención al cliente 24/7 con IA nos permitió expandirnos a nuevos mercados sin aumentar costos operativos.', name: 'Ana Rodríguez', role: 'CMO, E-commerce Plus' },
  ];
}
