import { Component, OnInit } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { BotService } from '../../services/bot.service';
import { Bot, BotType } from '../../models/bot.model';
import { NotificationService } from '../../services/notification.service';
import { LoadingSpinnerComponent } from '../../components/common/loading-spinner/loading-spinner.component';
import { ConfirmModalComponent } from '../../components/common/confirm-modal/confirm-modal.component';
import { getErrorMessage } from '../../utils/error.utils';

@Component({
  selector: 'app-bots-page',
  standalone: true,
  imports: [RouterModule, CommonModule, FormsModule, DatePipe, LoadingSpinnerComponent, ConfirmModalComponent],
  templateUrl: './bots-page.component.html',
  styleUrl: './bots-page.component.css'
})
export class BotsPageComponent implements OnInit {
  bots: Bot[] = [];
  filteredBots: Bot[] = [];
  isLoading: boolean = true;
  errorMessage: string = '';
  selectedType: string = 'all';
  selectedStatus: string = 'all';
  showDeleteModal: boolean = false;
  botToDelete: Bot | null = null;
  isDeleting: boolean = false;

  constructor(
    private botService: BotService,
    private router: Router,
    private notification: NotificationService
  ) {}

  ngOnInit(): void {
    this.loadBots();
  }

  loadBots(): void {
    this.isLoading = true;
    this.botService.getMyBots().subscribe({
      next: (bots) => {
        this.bots = bots;
        this.filteredBots = bots;
        this.isLoading = false;
      },
      error: (error) => {
        this.errorMessage = getErrorMessage(error, 'Error al cargar los bots');
        this.notification.error(this.errorMessage);
        this.isLoading = false;
      }
    });
  }

  onFilterChange(): void {
    this.filteredBots = this.bots.filter(bot => {
      const typeMatch = this.selectedType === 'all' || bot.type === this.selectedType;
      const statusMatch = this.selectedStatus === 'all' || 
        (this.selectedStatus === 'active' && bot.active) ||
        (this.selectedStatus === 'inactive' && !bot.active);
      return typeMatch && statusMatch;
    });
  }

  toggleBotActive(bot: Bot): void {
    this.botService.setBotActive(bot.id, !bot.active).subscribe({
      next: () => {
        bot.active = !bot.active;
        this.onFilterChange();
        this.notification.success(bot.active ? 'Bot activado' : 'Bot desactivado');
      },
      error: (error) => {
        this.notification.error(getErrorMessage(error, 'Error al cambiar el estado del bot'));
      }
    });
  }

  openDeleteModal(bot: Bot): void {
    this.botToDelete = bot;
    this.showDeleteModal = true;
  }

  closeDeleteModal(): void {
    if (!this.isDeleting) {
      this.showDeleteModal = false;
      this.botToDelete = null;
    }
  }

  confirmDeleteBot(): void {
    if (!this.botToDelete) return;
    this.isDeleting = true;
    this.botService.deleteBot(this.botToDelete.id).subscribe({
      next: () => {
        this.notification.success('Bot eliminado correctamente');
        this.showDeleteModal = false;
        this.botToDelete = null;
        this.isDeleting = false;
        this.loadBots();
      },
      error: (error) => {
        this.notification.error(getErrorMessage(error, 'Error al eliminar el bot'));
        this.isDeleting = false;
      }
    });
  }

  getBotTypeOptions(): string[] {
    return ['all', ...Object.values(BotType)];
  }

  get deleteBotMessage(): string {
    return this.botToDelete
      ? `¿Estás seguro de eliminar el bot "${this.botToDelete.name}"? Esta acción no se puede deshacer.`
      : '';
  }
}
