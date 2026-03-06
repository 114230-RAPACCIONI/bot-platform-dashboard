import { Component, OnInit } from '@angular/core';
import { RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AnalyticsService } from '../../services/analytics.service';
import { BotService } from '../../services/bot.service';
import { NotificationService } from '../../services/notification.service';
import { SkeletonBlocksComponent } from '../../components/common/skeleton/skeleton-blocks.component';
import {
  AnalyticsUsage,
  BotAnalytics,
  ConversationSummary
} from '../../models/analytics.model';
import { Bot } from '../../models/bot.model';
import { getErrorMessage } from '../../utils/error.utils';
import { BotTypeLabelPipe } from '../../pipes/bot-type-label.pipe';

/** Vista de una conversación con fecha formateada para el template */
export interface ConversationRow {
  sessionId: string;
  botId: string;
  messageCount: number;
  lastActivity: string;
  formattedLastActivity: string;
}

/** Vista de un bot con etiqueta de estado para el template */
export interface BotAnalyticsRow {
  botId: string;
  name: string;
  type: string;
  active: boolean;
  messagesThisMonth: number;
  statusLabel: string;
  avgLatencyMs?: number | null;
  topIntents?: string[] | null;
}

@Component({
  selector: 'app-analytics-page',
  standalone: true,
  imports: [RouterModule, CommonModule, SkeletonBlocksComponent, BotTypeLabelPipe],
  templateUrl: './analytics-page.component.html',
  styleUrl: './analytics-page.component.css'
})
export class AnalyticsPageComponent implements OnInit {
  usage: AnalyticsUsage | null = null;
  /** Porcentaje de uso (0-100); solo tiene sentido si hay límite */
  usagePercentage = 0;
  /** Texto para mostrar "X / Y" o "X (ilimitado)" */
  usageMessagesText = '';
  /** True si se debe mostrar la barra de progreso (tiene límite finito) */
  showUsageBar = false;

  botsAnalytics: BotAnalytics[] = [];
  /** Lista de bots con statusLabel ya calculado para la vista */
  botsForView: BotAnalyticsRow[] = [];
  conversations: ConversationSummary[] = [];
  /** Lista de conversaciones con fecha formateada para la vista */
  conversationsForView: ConversationRow[] = [];

  isLoadingUsage = true;
  isLoadingBots = true;
  isLoadingConversations = true;
  errorMessage = '';

  constructor(
    private analyticsService: AnalyticsService,
    private botService: BotService,
    private notification: NotificationService
  ) {}

  ngOnInit(): void {
    this.loadUsage();
    this.loadBotsAnalytics();
    this.loadConversations();
  }

  loadUsage(): void {
    this.isLoadingUsage = true;
    this.analyticsService.getCurrentUsage().subscribe({
      next: (data) => {
        this.usage = data;
        this.updateUsageDerived();
        this.isLoadingUsage = false;
      },
      error: (err) => {
        this.notification.error(getErrorMessage(err, 'Error al cargar uso'));
        this.isLoadingUsage = false;
      }
    });
  }

  loadBotsAnalytics(): void {
    this.isLoadingBots = true;
    this.botService.getMyBots().subscribe({
      next: (bots: Bot[]) => {
        const toFetch = bots.slice(0, 10);
        if (toFetch.length === 0) {
          this.botsForView = [];
          this.isLoadingBots = false;
          return;
        }
        let done = 0;
        const results: BotAnalytics[] = [];
        toFetch.forEach((bot) => {
          this.analyticsService.getBotAnalytics(bot.id).subscribe({
            next: (analytics) => {
              results.push(analytics);
              done++;
              if (done === toFetch.length) {
                this.botsAnalytics = results.sort(
                  (a, b) => b.messagesThisMonth - a.messagesThisMonth
                );
                this.botsForView = this.buildBotsForView(this.botsAnalytics);
                this.isLoadingBots = false;
              }
            },
            error: () => {
              done++;
              if (done === toFetch.length) {
                this.botsAnalytics = results;
                this.botsForView = this.buildBotsForView(this.botsAnalytics);
                this.isLoadingBots = false;
              }
            }
          });
        });
      },
      error: () => {
        this.botsForView = [];
        this.isLoadingBots = false;
      }
    });
  }

  loadConversations(): void {
    this.isLoadingConversations = true;
    this.analyticsService.getConversations().subscribe({
      next: (data) => {
        const list = (data || []).slice(0, 20);
        this.conversations = list;
        this.conversationsForView = this.buildConversationsForView(list);
        this.isLoadingConversations = false;
      },
      error: () => {
        this.conversations = [];
        this.conversationsForView = [];
        this.isLoadingConversations = false;
      }
    });
  }

  private updateUsageDerived(): void {
    if (!this.usage) {
      this.usagePercentage = 0;
      this.usageMessagesText = '';
      this.showUsageBar = false;
      return;
    }
    if (this.usage.messageLimit === -1) {
      this.usageMessagesText = `${this.usage.totalMessagesThisMonth} (ilimitado)`;
      this.showUsageBar = false;
      this.usagePercentage = 0;
      return;
    }
    this.usageMessagesText = `${this.usage.totalMessagesThisMonth} / ${this.usage.messageLimit}`;
    this.showUsageBar = this.usage.messageLimit > 0;
    if (this.usage.messageLimit > 0) {
      if (this.usage.totalMessagesThisMonth >= this.usage.messageLimit) {
        this.usagePercentage = 100;
      } else {
        this.usagePercentage = Math.round(
          (this.usage.totalMessagesThisMonth / this.usage.messageLimit) * 100
        );
      }
    } else {
      this.usagePercentage = 0;
    }
  }

  private buildBotsForView(bots: BotAnalytics[]): BotAnalyticsRow[] {
    return bots.map((b) => ({
      botId: b.botId,
      name: b.name,
      type: b.type,
      active: b.active,
      messagesThisMonth: b.messagesThisMonth,
      statusLabel: b.active ? 'Activo' : 'Inactivo',
      avgLatencyMs: b.avgLatencyMs ?? undefined,
      topIntents: b.topIntents ?? undefined
    }));
  }

  private buildConversationsForView(list: ConversationSummary[]): ConversationRow[] {
    return list.map((c) => ({
      sessionId: c.sessionId,
      botId: c.botId,
      messageCount: c.messageCount,
      lastActivity: c.lastActivity,
      formattedLastActivity: this.formatDate(c.lastActivity)
    }));
  }

  private formatDate(iso: string): string {
    if (!iso) return '-';
    const d = new Date(iso);
    return d.toLocaleDateString('es-AR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }
}
