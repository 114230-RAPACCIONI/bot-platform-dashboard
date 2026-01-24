import { Component, OnInit } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { BotService } from '../../services/bot.service';
import { Bot, BotType } from '../../models/bot.model';

@Component({
  selector: 'app-bots-page',
  standalone: true,
  imports: [RouterModule, CommonModule, FormsModule, DatePipe],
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

  constructor(
    private botService: BotService,
    private router: Router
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
        this.errorMessage = 'Error al cargar los bots';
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
      },
      error: (error) => {
        alert('Error al cambiar el estado del bot');
      }
    });
  }

  deleteBot(bot: Bot): void {
    if (confirm(`¿Estás seguro de eliminar el bot "${bot.name}"?`)) {
      this.botService.deleteBot(bot.id).subscribe({
        next: () => {
          this.loadBots();
        },
        error: (error) => {
          alert('Error al eliminar el bot');
        }
      });
    }
  }

  getBotTypeOptions(): string[] {
    return ['all', ...Object.values(BotType)];
  }
}
