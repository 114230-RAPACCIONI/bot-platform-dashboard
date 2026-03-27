import { Component, OnInit } from '@angular/core';
import { RouterModule } from '@angular/router';
import { CommonModule, DatePipe } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { IntegrationService } from '../../services/integration.service';
import { NotificationService } from '../../services/notification.service';
import {
  IntegrationConfig,
  CreateIntegrationRequest
} from '../../models/integration.model';
import { getErrorMessage } from '../../utils/error.utils';
import { SkeletonBlocksComponent } from '../../components/common/skeleton/skeleton-blocks.component';
import { getWebhookEventLabel } from '../../constants/labels';

const INTEGRATION_EVENT_OPTIONS = [
  'message_processed',
  'conversation_closed',
  'limit_reached',
  'plan_upgraded',
  'payment_failed',
  'bot_published',
  'bot_version_rollback'
] as const;

@Component({
  selector: 'app-integrations-page',
  standalone: true,
  imports: [
    RouterModule,
    CommonModule,
    ReactiveFormsModule,
    DatePipe,
    SkeletonBlocksComponent
  ],
  templateUrl: './integrations-page.component.html',
  styleUrl: './integrations-page.component.css'
})
export class IntegrationsPageComponent implements OnInit {
  integrations: IntegrationConfig[] = [];
  isLoading = true;
  showCreateModal = false;
  createForm: FormGroup;
  isCreating = false;
  editTarget: IntegrationConfig | null = null;
  editForm: FormGroup;
  isUpdating = false;
  deleteTarget: IntegrationConfig | null = null;
  isDeleting = false;

  eventOptions = INTEGRATION_EVENT_OPTIONS;

  constructor(
    private integrationService: IntegrationService,
    private fb: FormBuilder,
    private notification: NotificationService
  ) {
    this.createForm = this.fb.group({
      name: ['', [Validators.maxLength(255)]],
      url: ['', [Validators.required, Validators.maxLength(2048)]],
      secret: ['', [Validators.maxLength(512)]],
      events: [[]]
    });
    this.editForm = this.fb.group({
      name: ['', [Validators.maxLength(255)]],
      active: [true]
    });
  }

  ngOnInit(): void {
    this.loadIntegrations();
  }

  loadIntegrations(): void {
    this.isLoading = true;
    this.integrationService.list().subscribe({
      next: (list) => {
        this.integrations = list;
        this.isLoading = false;
      },
      error: (err) => {
        this.notification.error(getErrorMessage(err, 'Error al cargar integraciones'));
        this.isLoading = false;
      }
    });
  }

  openCreateModal(): void {
    this.createForm.reset({
      name: '',
      url: '',
      secret: '',
      events: []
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
    const events = this.createForm.value.events as string[];
    if (!events?.length) {
      this.notification.warning('Seleccioná al menos un evento');
      return;
    }
    const config = JSON.stringify({
      url: this.createForm.value.url.trim(),
      events,
      secret: this.createForm.value.secret?.trim() || null
    });
    const req: CreateIntegrationRequest = {
      type: 'ZAPIER',
      name: this.createForm.value.name?.trim() || undefined,
      config
    };
    this.isCreating = true;
    this.integrationService.create(req).subscribe({
      next: () => {
        this.notification.success('Integración creada correctamente');
        this.showCreateModal = false;
        this.isCreating = false;
        this.loadIntegrations();
      },
      error: (err) => {
        this.notification.error(getErrorMessage(err, 'Error al crear integración'));
        this.isCreating = false;
      }
    });
  }

  toggleCreateEvent(ev: string): void {
    const events: string[] = this.createForm.get('events')?.value ?? [];
    const i = events.indexOf(ev);
    if (i >= 0) events.splice(i, 1);
    else events.push(ev);
    this.createForm.patchValue({ events: [...events] });
  }

  openEditModal(integration: IntegrationConfig): void {
    this.editTarget = integration;
    this.editForm.patchValue({
      name: integration.name ?? '',
      active: integration.active
    });
  }

  closeEditModal(): void {
    if (!this.isUpdating) this.editTarget = null;
  }

  onUpdate(): void {
    if (!this.editTarget || this.editForm.invalid) return;
    this.isUpdating = true;
    this.integrationService
      .update(this.editTarget.id, {
        name: this.editForm.value.name?.trim() || undefined,
        active: this.editForm.value.active
      })
      .subscribe({
        next: () => {
          this.notification.success('Integración actualizada');
          this.editTarget = null;
          this.isUpdating = false;
          this.loadIntegrations();
        },
        error: (err) => {
          this.notification.error(getErrorMessage(err, 'Error al actualizar'));
          this.isUpdating = false;
        }
      });
  }

  openDeleteModal(integration: IntegrationConfig): void {
    this.deleteTarget = integration;
  }

  closeDeleteModal(): void {
    if (!this.isDeleting) this.deleteTarget = null;
  }

  confirmDelete(): void {
    if (!this.deleteTarget) return;
    this.isDeleting = true;
    this.integrationService.delete(this.deleteTarget.id).subscribe({
      next: () => {
        this.notification.success('Integración eliminada');
        this.deleteTarget = null;
        this.isDeleting = false;
        this.loadIntegrations();
      },
      error: (err) => {
        this.notification.error(getErrorMessage(err, 'Error al eliminar'));
        this.isDeleting = false;
      }
    });
  }

  getIntegrationLabel(type: string): string {
    if (type === 'ZAPIER') return 'Zapier';
    return type;
  }

  get deleteMessage(): string {
    return this.deleteTarget
      ? `¿Eliminar la integración "${this.deleteTarget.name || this.getIntegrationLabel(this.deleteTarget.type)}"? Dejará de recibir eventos.`
      : '';
  }

  /** Parsea configMasked para mostrar eventos si vienen en el JSON. */
  getEventsFromConfig(configMasked: string): string[] {
    if (!configMasked) return [];
    try {
      const obj = JSON.parse(configMasked);
      return Array.isArray(obj?.events) ? obj.events : [];
    } catch {
      return [];
    }
  }

  getEventLabel(eventType: string): string {
    return getWebhookEventLabel(eventType);
  }
}
