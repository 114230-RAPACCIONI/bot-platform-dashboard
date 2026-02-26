import { Component, OnInit } from '@angular/core';
import { Router, RouterModule, ActivatedRoute } from '@angular/router';
import { CommonModule, DatePipe } from '@angular/common';
import { BotService } from '../../services/bot.service';
import { NotificationService } from '../../services/notification.service';
import { Bot, BotType } from '../../models/bot.model';
import { getErrorMessage } from '../../utils/error.utils';
import { LoadingSpinnerComponent } from '../../components/common/loading-spinner/loading-spinner.component';
import { ConfirmModalComponent } from '../../components/common/confirm-modal/confirm-modal.component';
import { BotTypeLabelPipe } from '../../pipes/bot-type-label.pipe';

@Component({
  selector: 'app-bot-detail-page',
  standalone: true,
  imports: [RouterModule, CommonModule, DatePipe, LoadingSpinnerComponent, ConfirmModalComponent, BotTypeLabelPipe],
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

  constructor(
    private botService: BotService,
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

  setActiveTab(tab: string): void {
    this.activeTab = tab;
  }

  get deleteBotMessage(): string {
    return this.bot
      ? `¿Estás seguro de eliminar el bot "${this.bot.name}"? Esta acción no se puede deshacer.`
      : '';
  }
}
