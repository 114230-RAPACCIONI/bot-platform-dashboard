import { Component, OnInit } from '@angular/core';
import { Router, RouterModule, ActivatedRoute } from '@angular/router';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { BotService } from '../../services/bot.service';
import { NotificationService } from '../../services/notification.service';
import { Bot } from '../../models/bot.model';
import { KnowledgeService, KnowledgeChunkSummary } from '../../services/knowledge.service';
import { getErrorMessage } from '../../utils/error.utils';
import { LoadingSpinnerComponent } from '../../components/common/loading-spinner/loading-spinner.component';
import { ConfirmModalComponent } from '../../components/common/confirm-modal/confirm-modal.component';
import { BotTypeLabelPipe } from '../../pipes/bot-type-label.pipe';
import { VersionStatusLabelPipe } from '../../pipes/version-status-label.pipe';

@Component({
  selector: 'app-bot-detail-page',
  standalone: true,
  imports: [RouterModule, CommonModule, DatePipe, FormsModule, LoadingSpinnerComponent, ConfirmModalComponent, BotTypeLabelPipe, VersionStatusLabelPipe],
  templateUrl: './bot-detail-page.component.html',
  styleUrl: './bot-detail-page.component.css'
})
export class BotDetailPageComponent implements OnInit {
  bot: Bot | null = null;
  isLoading: boolean = true;
  errorMessage: string = '';
  activeTab: string = 'info';
  showDeleteModal: boolean = false;
  isDeleting: boolean = false;
  versions: Array<{ id: number; versionNumber: number; status: string; createdAt: string }> = [];
  loadingVersions = false;
  isPublishing = false;
  chunks: KnowledgeChunkSummary[] = [];
  loadingChunks = false;
  addKnowledgeText = '';
  isAddingKnowledge = false;

  constructor(
    private botService: BotService,
    private knowledgeService: KnowledgeService,
    private router: Router,
    private route: ActivatedRoute,
    private notification: NotificationService
  ) {}

  ngOnInit(): void {
    this.route.params.subscribe(params => {
      if (params['id']) {
        this.loadBot(params['id']);
      }
    });
  }

  loadBot(botId: string): void {
    this.isLoading = true;
    this.botService.getBot(botId).subscribe({
      next: (bot) => {
        this.bot = bot;
        this.isLoading = false;
      },
      error: (error) => {
        this.errorMessage = getErrorMessage(error, 'Error al cargar el bot');
        this.notification.error(this.errorMessage);
        this.isLoading = false;
      }
    });
  }

  toggleBotActive(): void {
    if (!this.bot) return;

    this.botService.setBotActive(this.bot.id, !this.bot.active).subscribe({
      next: (bot) => {
        this.bot = bot;
        this.notification.success(bot.active ? 'Bot activado' : 'Bot desactivado');
      },
      error: (error) => {
        this.notification.error(getErrorMessage(error, 'Error al cambiar el estado del bot'));
      }
    });
  }

  openDeleteModal(): void {
    this.showDeleteModal = true;
  }

  closeDeleteModal(): void {
    if (!this.isDeleting) {
      this.showDeleteModal = false;
    }
  }

  setActiveTab(tab: string): void {
    this.activeTab = tab;
    if (tab === 'versions' && this.bot) this.loadVersions();
    if (tab === 'knowledge' && this.bot) this.loadChunks();
  }

  loadChunks(): void {
    if (!this.bot) return;
    this.loadingChunks = true;
    this.knowledgeService.listChunks(this.bot.id).subscribe({
      next: (list) => {
        this.chunks = list;
        this.loadingChunks = false;
      },
      error: (err) => {
        this.notification.error(getErrorMessage(err, 'Error al cargar conocimiento'));
        this.loadingChunks = false;
      }
    });
  }

  addKnowledge(): void {
    if (!this.bot || !this.addKnowledgeText?.trim()) return;
    this.isAddingKnowledge = true;
    this.knowledgeService.addKnowledge(this.bot.id, this.addKnowledgeText.trim()).subscribe({
      next: (res) => {
        this.notification.success(`Se agregaron ${res.chunksSaved} fragmento(s) de conocimiento`);
        this.addKnowledgeText = '';
        this.isAddingKnowledge = false;
        this.loadChunks();
      },
      error: (err) => {
        this.notification.error(getErrorMessage(err, 'Error al agregar conocimiento'));
        this.isAddingKnowledge = false;
      }
    });
  }

  deleteChunk(chunkId: number): void {
    if (!this.bot) return;
    this.knowledgeService.deleteChunk(this.bot.id, chunkId).subscribe({
      next: () => {
        this.notification.success('Fragmento eliminado');
        this.loadChunks();
      },
      error: (err) => this.notification.error(getErrorMessage(err, 'Error al eliminar'))
    });
  }

  loadVersions(): void {
    if (!this.bot) return;
    this.loadingVersions = true;
    this.botService.listVersions(this.bot.id).subscribe({
      next: (list) => {
        this.versions = list;
        this.loadingVersions = false;
      },
      error: () => { this.loadingVersions = false; }
    });
  }

  publishVersion(): void {
    if (!this.bot) return;
    this.isPublishing = true;
    this.botService.publishVersion(this.bot.id).subscribe({
      next: () => {
        this.notification.success('Versión publicada. El runtime usará esta versión.');
        this.isPublishing = false;
        this.loadVersions();
      },
      error: (err) => {
        this.notification.error(getErrorMessage(err, 'Error al publicar'));
        this.isPublishing = false;
      }
    });
  }

  useVersion(versionId: number): void {
    if (!this.bot) return;
    this.botService.setPublishedVersion(this.bot.id, versionId).subscribe({
      next: () => {
        this.notification.success('Versión actualizada (rollback).');
        this.loadVersions();
      },
      error: (err) => this.notification.error(getErrorMessage(err, 'Error al cambiar versión'))
    });
  }

  confirmDeleteBot(): void {
    if (!this.bot) return;
    this.isDeleting = true;
    this.botService.deleteBot(this.bot.id).subscribe({
      next: () => {
        this.notification.success('Bot eliminado correctamente');
        this.router.navigate(['/bots']);
      },
      error: (error) => {
        this.notification.error(getErrorMessage(error, 'Error al eliminar el bot'));
        this.isDeleting = false;
      }
    });
  }

  // setActiveTab(tab: string): void {
  //   this.activeTab = tab;
  // }

  get deleteBotMessage(): string {
    return this.bot
      ? `¿Estás seguro de eliminar el bot "${this.bot.name}"? Esta acción no se puede deshacer.`
      : '';
  }

  get canAddKnowledge(): boolean {
    return !!this.addKnowledgeText?.trim() && !this.isAddingKnowledge;
  }

  get addKnowledgeButtonLabel(): string {
    return this.isAddingKnowledge ? 'Agregando...' : 'Agregar conocimiento';
  }
}
