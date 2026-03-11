import { Component, OnInit } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { CommonModule, DatePipe } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { ApiKeyService } from '../../services/api-key.service';
import { BotService } from '../../services/bot.service';
import { NotificationService } from '../../services/notification.service';
import { ApiKey, CreateApiKeyRequest } from '../../models/api-key.model';
import { Bot } from '../../models/bot.model';
import { LoadingSpinnerComponent } from '../../components/common/loading-spinner/loading-spinner.component';
import { SkeletonBlocksComponent } from '../../components/common/skeleton/skeleton-blocks.component';
import { ConfirmModalComponent } from '../../components/common/confirm-modal/confirm-modal.component';
import { getErrorMessage } from '../../utils/error.utils';
import { environment } from '../../constants/environment';

@Component({
  selector: 'app-api-keys-page',
  standalone: true,
  imports: [RouterModule, CommonModule, ReactiveFormsModule, DatePipe, LoadingSpinnerComponent, SkeletonBlocksComponent, ConfirmModalComponent],
  templateUrl: './api-keys-page.component.html',
  styleUrl: './api-keys-page.component.css'
})
export class ApiKeysPageComponent implements OnInit {
  apiKeys: ApiKey[] = [];
  bots: Bot[] = [];
  isLoading: boolean = true;
  showCreateModal: boolean = false;
  showKeyModal: boolean = false;
  generatedKey: string = '';
  keyForm: FormGroup;
  showRegenerateModal: boolean = false;
  keyToRegenerate: ApiKey | null = null;
  isRegenerating: boolean = false;
  showDeleteKeyModal: boolean = false;
  keyToDelete: ApiKey | null = null;
  isDeletingKey: boolean = false;
  isCreatingKey: boolean = false;
  showHowToUse = false;
  apiBaseUrl = environment.apiUrl || 'https://api.ejemplo.com';

  constructor(
    private apiKeyService: ApiKeyService,
    private botService: BotService,
    private fb: FormBuilder,
    private notification: NotificationService
  ) {
    this.keyForm = this.fb.group({
      name: ['', [Validators.required]],
      botId: ['']
    });
  }

  ngOnInit(): void {
    this.loadData();
  }

  loadData(): void {
    this.isLoading = true;
    
    this.apiKeyService.getMyApiKeys().subscribe({
      next: (keys) => {
        this.apiKeys = keys;
        this.isLoading = false;
      },
      error: (error) => {
        this.isLoading = false;
        this.notification.error(getErrorMessage(error, 'Error al cargar las API Keys'));
      }
    });

    this.botService.getMyBots().subscribe({
      next: (bots) => {
        this.bots = bots;
      }
    });
  }

  openCreateModal(): void {
    this.showCreateModal = true;
    this.keyForm.reset();
  }

  closeCreateModal(): void {
    this.showCreateModal = false;
    this.keyForm.reset();
  }

  onCreateKey(): void {
    if (this.keyForm.invalid) {
      this.keyForm.markAllAsTouched();
      return;
    }
    const data: CreateApiKeyRequest = {
      name: this.keyForm.value.name,
      botId: this.keyForm.value.botId || undefined
    };
    this.isCreatingKey = true;
    this.apiKeyService.createApiKey(data).subscribe({
      next: (response) => {
        this.generatedKey = response.apiKey;
        this.showCreateModal = false;
        this.showKeyModal = true;
        this.isCreatingKey = false;
        this.loadData();
        this.notification.success('API Key creada correctamente. ¡Guárdala ahora!');
      },
      error: (error) => {
        this.isCreatingKey = false;
        this.notification.error(getErrorMessage(error, 'Error al crear la API Key'));
      }
    });
  }

  closeKeyModal(): void {
    this.showKeyModal = false;
    this.generatedKey = '';
  }

  copyToClipboard(): void {
    navigator.clipboard.writeText(this.generatedKey).then(() => {
      this.notification.success('API Key copiada al portapapeles');
    });
  }

  openRegenerateModal(key: ApiKey): void {
    this.keyToRegenerate = key;
    this.showRegenerateModal = true;
  }

  closeRegenerateModal(): void {
    if (!this.isRegenerating) {
      this.showRegenerateModal = false;
      this.keyToRegenerate = null;
    }
  }

  confirmRegenerateKey(): void {
    if (!this.keyToRegenerate) return;
    this.isRegenerating = true;
    this.apiKeyService.regenerateApiKey(this.keyToRegenerate.id).subscribe({
      next: (response) => {
        this.generatedKey = response.apiKey;
        this.showRegenerateModal = false;
        this.keyToRegenerate = null;
        this.isRegenerating = false;
        this.showKeyModal = true;
        this.loadData();
        this.notification.success('API Key regenerada. ¡Guárdala ahora!');
      },
      error: (error) => {
        this.notification.error(getErrorMessage(error, 'Error al regenerar la API Key'));
        this.isRegenerating = false;
      }
    });
  }

  openDeleteKeyModal(key: ApiKey): void {
    this.keyToDelete = key;
    this.showDeleteKeyModal = true;
  }

  closeDeleteKeyModal(): void {
    if (!this.isDeletingKey) {
      this.showDeleteKeyModal = false;
      this.keyToDelete = null;
    }
  }

  confirmDeleteKey(): void {
    if (!this.keyToDelete) return;
    this.isDeletingKey = true;
    this.apiKeyService.deleteApiKey(this.keyToDelete.id).subscribe({
      next: () => {
        this.notification.success('API Key eliminada correctamente');
        this.showDeleteKeyModal = false;
        this.keyToDelete = null;
        this.isDeletingKey = false;
        this.loadData();
      },
      error: (error) => {
        this.notification.error(getErrorMessage(error, 'Error al eliminar la API Key'));
        this.isDeletingKey = false;
      }
    });
  }

  toggleKeyActive(key: ApiKey): void {
    this.apiKeyService.setApiKeyActive(key.id, !key.active).subscribe({
      next: () => {
        key.active = !key.active;
        this.notification.success(key.active ? 'API Key activada' : 'API Key desactivada');
      },
      error: (error) => {
        this.notification.error(getErrorMessage(error, 'Error al cambiar el estado'));
      }
    });
  }

  getBotName(botId?: string): string {
    if (!botId) return 'Todas mis bots';
    const bot = this.bots.find(b => b.id === botId);
    return bot ? bot.name : botId;
  }

  get regenerateKeyMessage(): string {
    return this.keyToRegenerate
      ? `¿Estás seguro? La API Key "${this.keyToRegenerate.name}" actual dejará de funcionar.`
      : '';
  }

  get deleteKeyMessage(): string {
    return this.keyToDelete
      ? `¿Estás seguro de eliminar la API Key "${this.keyToDelete.name}"? Las peticiones que la usen dejarán de funcionar.`
      : '';
  }
}
