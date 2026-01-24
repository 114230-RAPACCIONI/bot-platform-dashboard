import { Component, OnInit } from '@angular/core';
import { Router, RouterModule, ActivatedRoute } from '@angular/router';
import { CommonModule, DatePipe } from '@angular/common';
import { BotService } from '../../services/bot.service';
import { Bot, BotType } from '../../models/bot.model';

@Component({
  selector: 'app-bot-detail-page',
  standalone: true,
  imports: [RouterModule, CommonModule, DatePipe],
  templateUrl: './bot-detail-page.component.html',
  styleUrl: './bot-detail-page.component.css'
})
export class BotDetailPageComponent implements OnInit {
  bot: Bot | null = null;
  isLoading: boolean = true;
  errorMessage: string = '';
  activeTab: string = 'info';

  constructor(
    private botService: BotService,
    private router: Router,
    private route: ActivatedRoute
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
        this.errorMessage = 'Error al cargar el bot';
        this.isLoading = false;
      }
    });
  }

  toggleBotActive(): void {
    if (!this.bot) return;

    this.botService.setBotActive(this.bot.id, !this.bot.active).subscribe({
      next: (bot) => {
        this.bot = bot;
      },
      error: (error) => {
        alert('Error al cambiar el estado del bot');
      }
    });
  }

  deleteBot(): void {
    if (!this.bot) return;

    if (confirm(`¿Estás seguro de eliminar el bot "${this.bot.name}"?`)) {
      this.botService.deleteBot(this.bot.id).subscribe({
        next: () => {
          this.router.navigate(['/bots']);
        },
        error: (error) => {
          alert('Error al eliminar el bot');
        }
      });
    }
  }

  setActiveTab(tab: string): void {
    this.activeTab = tab;
  }
}
