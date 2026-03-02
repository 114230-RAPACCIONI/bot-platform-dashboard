import { Component, OnInit } from '@angular/core';
import { Router, RouterModule, ActivatedRoute } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { BotService } from '../../services/bot.service';
import { NotificationService } from '../../services/notification.service';
import { Bot, BotType, CreateBotRequest, UpdateBotRequest } from '../../models/bot.model';
import { getErrorMessage } from '../../utils/error.utils';
import { LoadingSpinnerComponent } from '../../components/common/loading-spinner/loading-spinner.component';
import { BotTypeLabelPipe } from '../../pipes/bot-type-label.pipe';

@Component({
  selector: 'app-bot-form-page',
  standalone: true,
  imports: [RouterModule, CommonModule, ReactiveFormsModule, LoadingSpinnerComponent, BotTypeLabelPipe],
  templateUrl: './bot-form-page.component.html',
  styleUrl: './bot-form-page.component.css'
})
export class BotFormPageComponent implements OnInit {
  botForm: FormGroup;
  isEditMode: boolean = false;
  botId: string | null = null;
  isLoading: boolean = false;
  isInitialLoading: boolean = false;
  errorMessage: string = '';
  showAdvanced: boolean = false;

  botTypes = Object.values(BotType);

  constructor(
    private fb: FormBuilder,
    private botService: BotService,
    private router: Router,
    private route: ActivatedRoute,
    private notification: NotificationService
  ) {
    this.botForm = this.fb.group({
      id: ['', [Validators.required, Validators.pattern(/^[a-zA-Z0-9-]+$/)]],
      name: ['', [Validators.required]],
      type: ['', [Validators.required]],
      description: [''],
      active: [true],
      systemPrompt: [''],
      temperature: [0.7, [Validators.min(0), Validators.max(1)]],
      maxTokens: [1000, [Validators.min(1)]],
      model: ['gpt-3.5-turbo'],
      ragEnabled: [false],
      ragTopK: [5, [Validators.min(1), Validators.max(20)]]
    });
  }

  ngOnInit(): void {
    this.route.params.subscribe(params => {
      if (params['id']) {
        this.isEditMode = true;
        this.botId = params['id'];
        this.loadBot();
        // En modo edición, el ID no es editable
        this.botForm.get('id')?.disable();
      }
    });
  }

  loadBot(): void {
    if (!this.botId) return;
    this.isInitialLoading = true;
    this.botService.getBot(this.botId).subscribe({
      next: (bot) => {
        this.botForm.patchValue({
          id: bot.id,
          name: bot.name,
          type: bot.type,
          description: bot.description || '',
          active: bot.active,
          systemPrompt: bot.config?.systemPrompt || '',
          temperature: bot.config?.temperature || 0.7,
          maxTokens: bot.config?.maxTokens || 1000,
          model: bot.config?.model || 'gpt-3.5-turbo',
          ragEnabled: bot.config?.ragEnabled ?? false,
          ragTopK: bot.config?.ragTopK ?? 5
        });
        this.isInitialLoading = false;
      },
      error: (error) => {
        this.errorMessage = getErrorMessage(error, 'Error al cargar el bot');
        this.notification.error(this.errorMessage);
        this.isInitialLoading = false;
      }
    });
  }

  onSubmit(): void {
    if (this.botForm.invalid) {
      this.botForm.markAllAsTouched();
      return;
    }
    this.isLoading = true;
    this.errorMessage = '';

      const formValue = this.botForm.value;
      const config = {
        systemPrompt: formValue.systemPrompt,
        temperature: formValue.temperature,
        maxTokens: formValue.maxTokens,
        model: formValue.model,
        ragEnabled: formValue.ragEnabled ?? false,
        ragTopK: formValue.ragEnabled ? (formValue.ragTopK ?? 5) : undefined
      };

      if (this.isEditMode && this.botId) {
        const updateData: UpdateBotRequest = {
          name: formValue.name,
          type: formValue.type,
          description: formValue.description,
          active: formValue.active,
          config: config
        };

        this.botService.updateBot(this.botId, updateData).subscribe({
          next: () => {
            this.notification.success('Bot actualizado correctamente');
            this.router.navigate(['/bots', this.botId]);
          },
          error: (error) => {
            this.errorMessage = getErrorMessage(error, 'Error al actualizar el bot');
            this.notification.error(this.errorMessage);
            this.isLoading = false;
          }
        });
      } else {
        const createData: CreateBotRequest = {
          id: formValue.id,
          name: formValue.name,
          type: formValue.type,
          description: formValue.description,
          active: formValue.active,
          config: config
        };

        this.botService.createBot(createData).subscribe({
          next: (bot) => {
            this.notification.success('Bot creado correctamente');
            this.router.navigate(['/bots', bot.id]);
          },
          error: (error) => {
            this.errorMessage = getErrorMessage(error, 'Error al crear el bot');
            this.notification.error(this.errorMessage);
            this.isLoading = false;
          }
        });
      }
  }

  onCancel(): void {
    this.router.navigate(['/bots']);
  }
}
