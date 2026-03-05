import { Component, OnInit } from '@angular/core';
import { RouterModule } from '@angular/router';
import { CommonModule, DatePipe } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { AutomationService } from '../../services/automation.service';
import { NotificationService } from '../../services/notification.service';
import { AutomationRule, AutomationRuleRequest } from '../../models/automation.model';
import { getErrorMessage } from '../../utils/error.utils';
import { SkeletonBlocksComponent } from '../../components/common/skeleton/skeleton-blocks.component';
import { ConfirmModalComponent } from '../../components/common/confirm-modal/confirm-modal.component';

@Component({
  selector: 'app-automation-page',
  standalone: true,
  imports: [RouterModule, CommonModule, DatePipe, ReactiveFormsModule, SkeletonBlocksComponent, ConfirmModalComponent],
  templateUrl: './automation-page.component.html',
  styleUrl: './automation-page.component.css'
})
export class AutomationPageComponent implements OnInit {
  rules: AutomationRule[] = [];
  isLoading = true;
  errorMessage = '';
  showCreateModal = false;
  isCreating = false;
  createForm: FormGroup;
  deleteTarget: AutomationRule | null = null;
  isDeleting = false;

  /** Eventos de plataforma que pueden usarse como trigger (valor = eventType del bus). */
  triggerOptions = [
    { value: 'message.responded', label: 'Mensaje respondido' },
    { value: 'message.received', label: 'Mensaje recibido' },
    { value: 'conversation.created', label: 'Conversación creada' },
    { value: 'conversation.closed', label: 'Conversación cerrada' },
    { value: 'subscription.updated', label: 'Suscripción actualizada' },
    { value: 'limit.reached', label: 'Límite alcanzado' },
    { value: 'payment.approved', label: 'Pago aprobado' },
    { value: 'payment.failed', label: 'Pago fallido' },
    { value: 'user.registered', label: 'Usuario registrado' },
    { value: 'bot.published', label: 'Bot publicado' },
    { value: 'contact.created', label: 'Contacto creado' },
    { value: 'contact.linked', label: 'Contacto vinculado' }
  ];

  constructor(
    private automationService: AutomationService,
    private notification: NotificationService,
    private fb: FormBuilder
  ) {
    this.createForm = this.fb.group({
      name: ['', [Validators.required, Validators.maxLength(200)]],
      triggerEventType: ['message.responded', Validators.required],
      triggerFilters: ['{}'],
      actions: ['[]', Validators.required],
      active: [true]
    });
  }

  ngOnInit(): void {
    this.loadRules();
  }

  loadRules(): void {
    this.isLoading = true;
    this.errorMessage = '';
    this.automationService.listRules().subscribe({
      next: (list) => {
        this.rules = list;
        this.isLoading = false;
      },
      error: (err) => {
        this.errorMessage = getErrorMessage(err, 'Error al cargar reglas');
        this.notification.error(this.errorMessage);
        this.isLoading = false;
      }
    });
  }

  openCreateModal(): void {
    this.createForm.reset({
      name: '',
      triggerEventType: 'message.responded',
      triggerFilters: '{}',
      actions: '[]',
      active: true
    });
    this.showCreateModal = true;
  }

  closeCreateModal(): void {
    if (!this.isCreating) this.showCreateModal = false;
  }

  onCreate(): void {
    if (this.createForm.invalid) {
      this.createForm.markAllAsTouched();
      return;
    }
    this.isCreating = true;
    const v = this.createForm.value;
    const request: AutomationRuleRequest = {
      name: v.name,
      triggerEventType: v.triggerEventType,
      triggerFilters: v.triggerFilters?.trim() || undefined,
      actions: v.actions,
      active: v.active
    };
    this.automationService.createRule(request).subscribe({
      next: () => {
        this.notification.success('Regla creada');
        this.showCreateModal = false;
        this.isCreating = false;
        this.loadRules();
      },
      error: (err) => {
        this.notification.error(getErrorMessage(err, 'Error al crear regla'));
        this.isCreating = false;
      }
    });
  }

  getTriggerLabel(eventType: string): string {
    const byValue = this.triggerOptions.find(o => o.value === eventType);
    return byValue ? byValue.label : eventType;
  }

  openDeleteModal(rule: AutomationRule): void {
    this.deleteTarget = rule;
  }

  closeDeleteModal(): void {
    if (!this.isDeleting) this.deleteTarget = null;
  }

  confirmDelete(): void {
    if (!this.deleteTarget) return;
    this.isDeleting = true;
    this.automationService.deleteRule(this.deleteTarget.id).subscribe({
      next: () => {
        this.notification.success('Regla eliminada');
        this.deleteTarget = null;
        this.isDeleting = false;
        this.loadRules();
      },
      error: (err) => {
        this.notification.error(getErrorMessage(err, 'Error al eliminar'));
        this.isDeleting = false;
      }
    });
  }

  get deleteConfirmMessage(): string {
    return this.deleteTarget
      ? `¿Eliminar la regla "${this.deleteTarget.name}"? Esta acción no se puede deshacer.`
      : '';
  }
}
