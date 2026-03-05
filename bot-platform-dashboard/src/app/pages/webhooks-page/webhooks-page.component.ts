import { Component, OnInit } from '@angular/core';
import { RouterModule } from '@angular/router';
import { CommonModule, DatePipe } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { WebhookService } from '../../services/webhook.service';
import { NotificationService } from '../../services/notification.service';
import { WebhookEndpoint, CreateWebhookRequest, WebhookDelivery } from '../../models/webhook.model';
import { getErrorMessage } from '../../utils/error.utils';
import { getWebhookEventLabel } from '../../constants/labels';
import { SkeletonBlocksComponent } from '../../components/common/skeleton/skeleton-blocks.component';
import { DeliveryStatusLabelPipe } from '../../pipes/delivery-status-label.pipe';

const EVENT_OPTIONS: Array<'message_processed' | 'conversation_closed' | 'limit_reached'> = [
  'message_processed',
  'conversation_closed',
  'limit_reached'
];

@Component({
  selector: 'app-webhooks-page',
  standalone: true,
  imports: [RouterModule, CommonModule, ReactiveFormsModule, DatePipe, SkeletonBlocksComponent, DeliveryStatusLabelPipe],
  templateUrl: './webhooks-page.component.html',
  styleUrl: './webhooks-page.component.css'
})
export class WebhooksPageComponent implements OnInit {
  webhooks: WebhookEndpoint[] = [];
  isLoading = true;
  showCreateModal = false;
  createForm: FormGroup;
  isCreating = false;
  deleteTarget: WebhookEndpoint | null = null;
  isDeleting = false;
  deliveriesFor: WebhookEndpoint | null = null;
  deliveries: WebhookDelivery[] = [];
  loadingDeliveries = false;
  retryingDeliveryId: number | null = null;
  confirmRetryDelivery: WebhookDelivery | null = null;

  eventOptions = EVENT_OPTIONS;

  constructor(
    private webhookService: WebhookService,
    private fb: FormBuilder,
    private notification: NotificationService
  ) {
    this.createForm = this.fb.group({
      url: ['', [Validators.required, Validators.maxLength(2048)]],
      secret: ['', [Validators.maxLength(512)]],
      events: [[]]
    });
  }

  ngOnInit(): void {
    this.loadWebhooks();
  }

  loadWebhooks(): void {
    this.isLoading = true;
    this.webhookService.list().subscribe({
      next: (list) => {
        this.webhooks = list;
        this.isLoading = false;
      },
      error: (err) => {
        this.notification.error(getErrorMessage(err, 'Error al cargar webhooks'));
        this.isLoading = false;
      }
    });
  }

  openCreateModal(): void {
    this.createForm.reset({ url: '', secret: '', events: [] });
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
    this.isCreating = true;
    const req: CreateWebhookRequest = {
      url: this.createForm.value.url,
      secret: this.createForm.value.secret || undefined,
      events: events as any
    };
    this.webhookService.create(req).subscribe({
      next: () => {
        this.notification.success('Webhook creado correctamente');
        this.showCreateModal = false;
        this.isCreating = false;
        this.loadWebhooks();
      },
      error: (err) => {
        this.notification.error(getErrorMessage(err, 'Error al crear webhook'));
        this.isCreating = false;
      }
    });
  }

  toggleEvent(ev: string): void {
    const events: string[] = this.createForm.get('events')?.value ?? [];
    const i = events.indexOf(ev);
    if (i >= 0) events.splice(i, 1);
    else events.push(ev);
    this.createForm.patchValue({ events });
  }

  openDeleteModal(w: WebhookEndpoint): void {
    this.deleteTarget = w;
  }

  closeDeleteModal(): void {
    if (!this.isDeleting) this.deleteTarget = null;
  }

  confirmDelete(): void {
    if (!this.deleteTarget) return;
    this.isDeleting = true;
    this.webhookService.delete(this.deleteTarget.id).subscribe({
      next: () => {
        this.notification.success('Webhook eliminado');
        this.deleteTarget = null;
        this.isDeleting = false;
        this.loadWebhooks();
      },
      error: (err) => {
        this.notification.error(getErrorMessage(err, 'Error al eliminar'));
        this.isDeleting = false;
      }
    });
  }

  openDeliveries(w: WebhookEndpoint): void {
    this.deliveriesFor = w;
    this.deliveries = [];
    this.loadingDeliveries = true;
    this.webhookService.getDeliveries(w.id).subscribe({
      next: (list) => {
        this.deliveries = list;
        this.loadingDeliveries = false;
      },
      error: () => {
        this.loadingDeliveries = false;
      }
    });
  }

  closeDeliveries(): void {
    this.deliveriesFor = null;
    this.confirmRetryDelivery = null;
  }

  requestRetry(d: WebhookDelivery): void {
    this.confirmRetryDelivery = d;
  }

  cancelRetry(): void {
    this.confirmRetryDelivery = null;
  }

  confirmRetry(): void {
    const d = this.confirmRetryDelivery;
    if (!d || !this.deliveriesFor) return;
    this.retryingDeliveryId = d.id;
    this.webhookService.retryDelivery(d.id).subscribe({
      next: () => {
        this.notification.success('Reintento programado');
        this.confirmRetryDelivery = null;
        this.retryingDeliveryId = null;
        this.loadDeliveriesAgain();
      },
      error: (err) => {
        this.notification.error(getErrorMessage(err, 'Error al reintentar'));
        this.retryingDeliveryId = null;
      }
    });
  }

  private loadDeliveriesAgain(): void {
    if (!this.deliveriesFor) return;
    this.webhookService.getDeliveries(this.deliveriesFor.id).subscribe({
      next: (list) => { this.deliveries = list; }
    });
  }

  get deleteMessage(): string {
    return this.deleteTarget ? '¿Eliminar este webhook? La URL dejará de recibir eventos.' : '';
  }

  isRetrying(d: WebhookDelivery): boolean {
    return this.retryingDeliveryId === d.id;
  }

  get retryConfirmButtonLabel(): string {
    return this.retryingDeliveryId !== null ? 'Enviando...' : 'Reintentar';
  }

  get isRetryConfirmDisabled(): boolean {
    return this.retryingDeliveryId !== null;
  }

  getDeliveryDate(d: WebhookDelivery): string | undefined {
    return d.sentAt ?? d.createdAt;
  }

  /** User-friendly label for webhook event type (non-technical). */
  getEventLabel(eventType: string): string {
    return getWebhookEventLabel(eventType);
  }
}
