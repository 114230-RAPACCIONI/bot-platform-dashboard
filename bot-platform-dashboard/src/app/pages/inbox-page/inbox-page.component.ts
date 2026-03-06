import { Component, OnInit } from '@angular/core';
import { RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AnalyticsService } from '../../services/analytics.service';
import { NotificationService } from '../../services/notification.service';
import { ConversationSummary, ConversationMessage } from '../../models/analytics.model';
import { getErrorMessage } from '../../utils/error.utils';
import { SkeletonBlocksComponent } from '../../components/common/skeleton/skeleton-blocks.component';

@Component({
  selector: 'app-inbox-page',
  standalone: true,
  imports: [RouterModule, CommonModule, SkeletonBlocksComponent],
  templateUrl: './inbox-page.component.html',
  styleUrl: './inbox-page.component.css'
})
export class InboxPageComponent implements OnInit {
  conversations: ConversationSummary[] = [];
  selectedConversation: ConversationSummary | null = null;
  messages: ConversationMessage[] = [];
  isLoading = true;
  isLoadingMessages = false;
  errorMessage = '';

  constructor(
    private analyticsService: AnalyticsService,
    private notification: NotificationService
  ) {}

  ngOnInit(): void {
    this.loadConversations();
  }

  loadConversations(): void {
    this.isLoading = true;
    this.errorMessage = '';
    this.analyticsService.getConversations().subscribe({
      next: (list) => {
        this.conversations = (list || []).slice(0, 50);
        this.isLoading = false;
      },
      error: (err) => {
        this.errorMessage = getErrorMessage(err, 'Error al cargar conversaciones');
        this.notification.error(this.errorMessage);
        this.isLoading = false;
      }
    });
  }

  selectConversation(c: ConversationSummary): void {
    this.selectedConversation = c;
    this.loadMessages(c.sessionId);
  }

  loadMessages(sessionId: string): void {
    this.isLoadingMessages = true;
    this.messages = [];
    this.analyticsService.getConversationMessages(sessionId).subscribe({
      next: (list) => {
        this.messages = list || [];
        this.isLoadingMessages = false;
      },
      error: (err) => {
        this.notification.error(getErrorMessage(err, 'Error al cargar mensajes'));
        this.messages = [];
        this.isLoadingMessages = false;
      }
    });
  }

  closeDetail(): void {
    this.selectedConversation = null;
    this.messages = [];
  }

  formatDate(iso: string): string {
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

  getRoleLabel(role: string): string {
    const labels: Record<string, string> = {
      USER: 'Usuario',
      ASSISTANT: 'Bot',
      SYSTEM: 'Sistema'
    };
    return labels[role] ?? role;
  }
}
