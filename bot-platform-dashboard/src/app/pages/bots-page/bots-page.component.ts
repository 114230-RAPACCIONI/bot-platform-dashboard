import { Component, OnInit } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { BotService } from '../../services/bot.service';
import { SubscriptionService } from '../../services/subscription.service';
import { Bot, BotType } from '../../models/bot.model';
import { SubscriptionPlan } from '../../models/subscription.model';
import { NotificationService } from '../../services/notification.service';
import { SkeletonBlocksComponent } from '../../components/common/skeleton/skeleton-blocks.component';
import { ConfirmModalComponent } from '../../components/common/confirm-modal/confirm-modal.component';
import { getErrorMessage } from '../../utils/error.utils';
import { BotTypeLabelPipe } from '../../pipes/bot-type-label.pipe';

@Component({
  selector: 'app-bots-page',
  standalone: true,
  imports: [RouterModule, CommonModule, FormsModule, DatePipe, SkeletonBlocksComponent, ConfirmModalComponent, BotTypeLabelPipe],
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

  /** Límite de bots del plan actual (-1 = ilimitado). */
  botLimit: number = -1;
  /** Si el usuario puede crear más bots según su plan. */
  canCreateMoreBots: boolean = true;
  /** Mensaje cuando alcanzó el límite (para mostrar en la UI). */
  botLimitMessage: string = '';

  constructor(
    private botService: BotService,
    private subscriptionService: SubscriptionService,
    private router: Router,
    private notification: NotificationService
  ) {}

  ngOnInit(): void {
    this.loadBots();
    this.loadSubscriptionForLimit();
  }

  private loadSubscriptionForLimit(): void {
    this.subscriptionService.getCurrentSubscription().subscribe({
      next: (sub) => {
        this.botLimit = this.getBotLimitForPlan(sub.plan);
        this.updateCanCreateMoreBots();
      },
      error: () => {
        this.canCreateMoreBots = true;
      }
    });
  }

  private getBotLimitForPlan(plan: SubscriptionPlan): number {
    switch (plan) {
      case SubscriptionPlan.FREE: return 1;
      case SubscriptionPlan.STARTER: return 3;
      case SubscriptionPlan.PROFESSIONAL: return 10;
      case SubscriptionPlan.ENTERPRISE: return -1;
      default: return 1;
    }
  }

  private updateCanCreateMoreBots(): void {
    if (this.botLimit === -1) {
      this.canCreateMoreBots = true;
      this.botLimitMessage = '';
      return;
    }
    this.canCreateMoreBots = this.bots.length < this.botLimit;
    this.botLimitMessage = this.canCreateMoreBots
      ? ''
      : 'Has alcanzado el límite de bots de tu plan. Actualizá tu suscripción para crear más.';
  }

  loadBots(): void {
    this.isLoading = true;
    this.botService.getMyBots().subscribe({
      next: (bots) => {
        this.bots = bots;
        this.filteredBots = bots;
        this.isLoading = false;
        this.updateCanCreateMoreBots();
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
