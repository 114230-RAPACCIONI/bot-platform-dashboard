import { CommonModule } from '@angular/common';
import {
  AfterViewInit,
  Component,
  ElementRef,
  EventEmitter,
  Input,
  OnDestroy,
  Output,
  Renderer2,
  ViewChild,
} from '@angular/core';
import { RouterModule } from '@angular/router';

interface DemoTurn {
  role: 'user' | 'bot';
  text: string;
  delayMs: number;
}

/**
 * Modal con una conversación de ejemplo animada bot-usuario.
 * No requiere video ni assets externos: cuenta el flujo "atención por WhatsApp"
 * en ~6 segundos. Cerrable con Escape / click en backdrop / botón.
 */
@Component({
  selector: 'app-demo-modal',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './demo-modal.component.html',
  styleUrl: './demo-modal.component.css',
})
export class DemoModalComponent implements AfterViewInit, OnDestroy {
  @Input() open = false;
  @Output() closed = new EventEmitter<void>();

  @ViewChild('dialog') dialogRef?: ElementRef<HTMLElement>;

  readonly script: DemoTurn[] = [
    { role: 'user', text: 'Hola, quería saber el precio del producto X', delayMs: 0 },
    { role: 'bot', text: '¡Hola! El producto X cuesta $24.999. ¿Querés que te lo reserve y te paso el link de pago?', delayMs: 1200 },
    { role: 'user', text: 'Sí, dale', delayMs: 2600 },
    { role: 'bot', text: 'Listo, reservado por 30 min ✅ Acá tu link: pago.tubot.com/X-7821', delayMs: 3800 },
  ];

  visibleTurns: DemoTurn[] = [];
  private timers: ReturnType<typeof setTimeout>[] = [];
  private keyHandler?: (e: KeyboardEvent) => void;

  constructor(private renderer: Renderer2) {}

  ngAfterViewInit(): void {
    if (this.open) {
      this.startSequence();
      this.attachKeydown();
      this.lockBodyScroll();
    }
  }

  ngOnChanges(): void {
    // Si el input `open` cambia desde el padre, sincronizamos animación y body lock.
    if (this.open) {
      this.startSequence();
      this.attachKeydown();
      this.lockBodyScroll();
    } else {
      this.cleanup();
    }
  }

  ngOnDestroy(): void {
    this.cleanup();
  }

  close(): void {
    if (!this.open) return;
    this.closed.emit();
  }

  onBackdropClick(event: MouseEvent): void {
    if (event.target === event.currentTarget) {
      this.close();
    }
  }

  private startSequence(): void {
    this.clearTimers();
    this.visibleTurns = [];
    this.script.forEach((turn) => {
      const id = setTimeout(() => {
        this.visibleTurns = [...this.visibleTurns, turn];
      }, turn.delayMs);
      this.timers.push(id);
    });
  }

  private clearTimers(): void {
    this.timers.forEach((t) => clearTimeout(t));
    this.timers = [];
  }

  private attachKeydown(): void {
    if (this.keyHandler) return;
    this.keyHandler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') this.close();
    };
    document.addEventListener('keydown', this.keyHandler);
  }

  private lockBodyScroll(): void {
    this.renderer.setStyle(document.body, 'overflow', 'hidden');
  }

  private unlockBodyScroll(): void {
    this.renderer.removeStyle(document.body, 'overflow');
  }

  private cleanup(): void {
    this.clearTimers();
    if (this.keyHandler) {
      document.removeEventListener('keydown', this.keyHandler);
      this.keyHandler = undefined;
    }
    this.unlockBodyScroll();
  }
}
