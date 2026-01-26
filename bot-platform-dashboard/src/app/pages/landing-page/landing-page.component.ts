import { Component, OnInit, AfterViewInit, OnDestroy, Renderer2 } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-landing-page',
  standalone: true,
  imports: [RouterModule, CommonModule],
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
    // Forzar fondo oscuro en el body
    this.renderer.setStyle(document.body, 'background-color', '#050508');
    this.renderer.setStyle(document.body, 'color', '#ffffff');
    this.renderer.addClass(document.body, 'landing-page-active');
    this.startTypingAnimation();
  }

  ngOnDestroy(): void {
    // Restaurar estilos del body al salir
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
    const observerOptions = {
      threshold: 0.1,
      rootMargin: '0px 0px -100px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('animate-in');
        }
      });
    }, observerOptions);

    document.querySelectorAll('.animate-on-scroll').forEach(el => {
      observer.observe(el);
    });
  }

  createParticles(): void {
    const canvas = document.getElementById('particles-canvas') as HTMLCanvasElement;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const particles: Array<{x: number, y: number, vx: number, vy: number, size: number}> = [];
    const particleCount = 50;

    for (let i = 0; i < particleCount; i++) {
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
      
      particles.forEach((particle, i) => {
        particle.x += particle.vx;
        particle.y += particle.vy;

        if (particle.x < 0 || particle.x > canvas.width) particle.vx *= -1;
        if (particle.y < 0 || particle.y > canvas.height) particle.vy *= -1;

        ctx.beginPath();
        ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(99, 102, 241, 0.5)';
        ctx.fill();

        particles.slice(i + 1).forEach(otherParticle => {
          const dx = particle.x - otherParticle.x;
          const dy = particle.y - otherParticle.y;
          const distance = Math.sqrt(dx * dx + dy * dy);

          if (distance < 120) {
            ctx.beginPath();
            ctx.moveTo(particle.x, particle.y);
            ctx.lineTo(otherParticle.x, otherParticle.y);
            ctx.strokeStyle = `rgba(99, 102, 241, ${0.2 * (1 - distance / 120)})`;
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
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  botTypes = [
    {
      id: 'sales',
      icon: '🤖',
      name: 'SALES',
      description: 'Aumenta tus ventas con un asistente inteligente que entiende a tus clientes',
      features: ['IA Conversacional', 'Generación de Leads', 'Análisis Predictivo']
    },
    {
      id: 'customer-service',
      icon: '💬',
      name: 'CUSTOMER_SERVICE',
      description: 'Atención 24/7 sin límites con respuestas instantáneas y precisas',
      features: ['Multicanal', 'Resolución Automática', 'Satisfacción Garantizada']
    },
    {
      id: 'collections',
      icon: '💳',
      name: 'COLLECTIONS',
      description: 'Gestiona cobranzas de forma automática con tacto y eficiencia',
      features: ['Recordatorios Inteligentes', 'Negociación Automática', 'Seguimiento Continuo']
    },
    {
      id: 'appointments',
      icon: '📅',
      name: 'APPOINTMENTS',
      description: 'Agenda turnos sin esfuerzo, optimizando tu disponibilidad',
      features: ['Sincronización', 'Recordatorios', 'Reagendamiento']
    },
    {
      id: 'tech-support',
      icon: '🔧',
      name: 'TECH_SUPPORT',
      description: 'Resuelve problemas técnicos al instante con conocimiento experto',
      features: ['Diagnóstico IA', 'Soluciones Rápidas', 'Base de Conocimientos']
    }
  ];

  plans = [
    {
      name: 'FREE',
      price: '0',
      badge: null,
      featured: false,
      features: [
        '1 Bot',
        '100 mensajes/mes',
        'Integraciones básicas',
        'Soporte básico',
        'API Access'
      ],
      buttonText: 'Comenzar Gratis'
    },
    {
      name: 'STARTER',
      price: '29',
      badge: null,
      featured: false,
      features: [
        '3 Bots',
        '1,000 mensajes/mes',
        'Integraciones básicas',
        'Soporte estándar',
        'Analytics Básico'
      ],
      buttonText: 'Comenzar'
    },
    {
      name: 'PROFESSIONAL',
      price: '99',
      badge: 'Popular',
      featured: true,
      features: [
        '10 Bots',
        '10,000 mensajes/mes',
        'Todas las integraciones',
        'Soporte prioritario',
        'Analytics Avanzado',
        'Custom Training'
      ],
      buttonText: 'Comenzar'
    },
    {
      name: 'ENTERPRISE',
      price: '299',
      badge: null,
      featured: false,
      features: [
        'Bots ilimitados',
        'Mensajes ilimitados',
        'Todas + White-label',
        'Soporte dedicado',
        'Analytics Enterprise',
        'Custom Development'
      ],
      buttonText: 'Contactar'
    }
  ];

  testimonials = [
    {
      icon: '💼',
      text: 'Redujimos el tiempo de respuesta a clientes en un 80% y aumentamos las ventas en un 35% con nuestro bot de ventas.',
      name: 'María González',
      role: 'CEO, TechSolutions'
    },
    {
      icon: '🏥',
      text: 'Nuestro bot de turnos gestiona más de 500 citas diarias automáticamente, liberando a nuestro personal para tareas más importantes.',
      name: 'Dr. Carlos Martínez',
      role: 'Director, Clínica Salud'
    },
    {
      icon: '🛒',
      text: 'La atención al cliente 24/7 con IA nos permitió expandirnos a nuevos mercados sin aumentar costos operativos.',
      name: 'Ana Rodríguez',
      role: 'CMO, E-commerce Plus'
    }
  ];
}
