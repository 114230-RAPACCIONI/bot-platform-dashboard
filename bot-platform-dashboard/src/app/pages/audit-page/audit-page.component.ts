import {Component, OnInit} from '@angular/core';
import {RouterModule} from '@angular/router';
import {CommonModule, DatePipe} from '@angular/common';
import {FormsModule} from '@angular/forms';
import {AuditService} from '../../services/audit.service';
import {NotificationService} from '../../services/notification.service';
import {AuditEvent, AuditPage, AuditAction} from '../../models/audit.model';
import {getErrorMessage} from '../../utils/error.utils';
import {SkeletonBlocksComponent} from '../../components/common/skeleton/skeleton-blocks.component';

@Component({
  selector: 'app-audit-page',
  standalone: true,
  imports: [RouterModule, CommonModule, FormsModule, DatePipe, SkeletonBlocksComponent],
  templateUrl: './audit-page.component.html',
  styleUrl: './audit-page.component.css'
})
export class AuditPageComponent implements OnInit {
  data: AuditPage | null = null;
  isLoading = true;
  errorMessage = '';
  fromDate = '';
  toDate = '';
  actionFilter = '';
  page = 0;
  size = 20;
  isExporting = false;
  exportMenuOpen = false;

  readonly actionOptions: AuditAction[] = [
    'create_bot', 'update_bot', 'delete_bot', 'create_api_key', 'delete_api_key', 'change_plan', 'login'
  ];

  readonly actionLabels: Record<string, string> = {
    create_bot: 'Crear bot',
    update_bot: 'Actualizar bot',
    delete_bot: 'Eliminar bot',
    create_api_key: 'Crear API key',
    delete_api_key: 'Eliminar API key',
    change_plan: 'Cambiar plan',
    login: 'Inicio de sesión'
  };

  constructor(
    private auditService: AuditService,
    private notification: NotificationService
  ) {
  }

  ngOnInit(): void {
    this.loadEvents();
  }

  loadEvents(): void {
    this.isLoading = true;
    this.errorMessage = '';
    this.auditService.getEvents({
      fromDate: this.fromDate || undefined,
      toDate: this.toDate || undefined,
      page: this.page,
      size: this.size
    }).subscribe({
      next: (res) => {
        this.data = res;
        this.isLoading = false;
      },
      error: (err) => {
        this.errorMessage = getErrorMessage(err, 'Error al cargar el registro de actividad');
        this.notification.error(this.errorMessage);
        this.isLoading = false;
      }
    });
  }

  applyFilters(): void {
    this.page = 0;
    this.loadEvents();
  }

  clearFilters(): void {
    this.fromDate = '';
    this.toDate = '';
    this.actionFilter = '';
    this.page = 0;
    this.loadEvents();
  }

  goToPage(p: number): void {
    this.page = p;
    this.loadEvents();
  }

  exportAndClose(format: 'csv' | 'pdf' | 'xlsx'): void {
    this.exportMenuOpen = false;
    this.exportFormat(format);
  }

  exportFormat(format: 'csv' | 'pdf' | 'xlsx'): void {
    this.isExporting = true;
    this.auditService.exportAudit(
      format,
      this.fromDate || undefined,
      this.toDate || undefined
    ).subscribe({
      next: (blob) => {
        const ext = format === 'xlsx' ? 'xlsx' : format;
        const name = `audit_export_${new Date().toISOString().slice(0, 10)}.${ext}`;
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = name;
        a.click();
        URL.revokeObjectURL(url);
        this.isExporting = false;
        this.notification.success(`Exportación ${ext.toUpperCase()} descargada`);
      },
      error: (err) => {
        this.notification.error(getErrorMessage(err, 'Error al exportar'));
        this.isExporting = false;
      }
    });
  }

  get events(): AuditEvent[] {
    const list = this.data?.content ?? [];
    if (!this.actionFilter) return list;
    return list.filter(e => e.action === this.actionFilter);
  }

  get totalPages(): number {
    return this.data?.totalPages ?? 0;
  }
}
