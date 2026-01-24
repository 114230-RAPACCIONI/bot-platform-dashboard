import { Component, OnInit } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { CommonModule, DatePipe } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { ApiKeyService } from '../../services/api-key.service';
import { BotService } from '../../services/bot.service';
import { ApiKey, CreateApiKeyRequest } from '../../models/api-key.model';
import { Bot } from '../../models/bot.model';

@Component({
  selector: 'app-api-keys-page',
  standalone: true,
  imports: [RouterModule, CommonModule, ReactiveFormsModule, DatePipe],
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

  constructor(
    private apiKeyService: ApiKeyService,
    private botService: BotService,
    private fb: FormBuilder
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
    if (this.keyForm.valid) {
      const data: CreateApiKeyRequest = {
        name: this.keyForm.value.name,
        botId: this.keyForm.value.botId || undefined
      };

      this.apiKeyService.createApiKey(data).subscribe({
        next: (response) => {
          this.generatedKey = response.apiKey;
          this.showCreateModal = false;
          this.showKeyModal = true;
          this.loadData();
        },
        error: (error) => {
          alert('Error al crear la API Key');
        }
      });
    }
  }

  closeKeyModal(): void {
    this.showKeyModal = false;
    this.generatedKey = '';
  }

  copyToClipboard(): void {
    navigator.clipboard.writeText(this.generatedKey).then(() => {
      alert('API Key copiada al portapapeles');
    });
  }

  regenerateKey(keyId: number): void {
    if (confirm('¿Estás seguro de regenerar esta API Key? Esto invalidará la key anterior.')) {
      this.apiKeyService.regenerateApiKey(keyId).subscribe({
        next: (response) => {
          this.generatedKey = response.apiKey;
          this.showKeyModal = true;
          this.loadData();
        },
        error: (error) => {
          alert('Error al regenerar la API Key');
        }
      });
    }
  }

  deleteKey(keyId: number): void {
    if (confirm('¿Estás seguro de eliminar esta API Key?')) {
      this.apiKeyService.deleteApiKey(keyId).subscribe({
        next: () => {
          this.loadData();
        },
        error: (error) => {
          alert('Error al eliminar la API Key');
        }
      });
    }
  }

  toggleKeyActive(key: ApiKey): void {
    this.apiKeyService.setApiKeyActive(key.id, !key.active).subscribe({
      next: () => {
        key.active = !key.active;
      },
      error: (error) => {
        alert('Error al cambiar el estado de la API Key');
      }
    });
  }

  getBotName(botId?: string): string {
    if (!botId) return 'Todas mis bots';
    const bot = this.bots.find(b => b.id === botId);
    return bot ? bot.name : botId;
  }
}
