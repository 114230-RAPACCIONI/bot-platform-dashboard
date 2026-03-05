import { Component, OnInit } from '@angular/core';
import { RouterModule } from '@angular/router';
import { CommonModule, DatePipe } from '@angular/common';
import { CrmService } from '../../services/crm.service';
import { NotificationService } from '../../services/notification.service';
import { Contact, Lead, PageResponse } from '../../models/crm.model';
import { getErrorMessage } from '../../utils/error.utils';
import { SkeletonBlocksComponent } from '../../components/common/skeleton/skeleton-blocks.component';

@Component({
  selector: 'app-crm-page',
  standalone: true,
  imports: [RouterModule, CommonModule, DatePipe, SkeletonBlocksComponent],
  templateUrl: './crm-page.component.html',
  styleUrl: './crm-page.component.css'
})
export class CrmPageComponent implements OnInit {
  activeTab: 'contacts' | 'leads' = 'contacts';

  contactsPage: PageResponse<Contact> | null = null;
  leadsPage: PageResponse<Lead> | null = null;
  isLoadingContacts = true;
  isLoadingLeads = true;
  errorContacts = '';
  errorLeads = '';
  contactsPageNumber = 0;
  leadsPageNumber = 0;
  readonly pageSize = 20;

  constructor(
    private crmService: CrmService,
    private notification: NotificationService
  ) {}

  ngOnInit(): void {
    this.loadContacts();
    this.loadLeads();
  }

  setTab(tab: 'contacts' | 'leads'): void {
    this.activeTab = tab;
  }

  loadContacts(): void {
    this.isLoadingContacts = true;
    this.errorContacts = '';
    this.crmService.listContacts({ page: this.contactsPageNumber, size: this.pageSize }).subscribe({
      next: (page) => {
        this.contactsPage = page;
        this.isLoadingContacts = false;
      },
      error: (err) => {
        this.errorContacts = getErrorMessage(err, 'Error al cargar contactos');
        this.notification.error(this.errorContacts);
        this.isLoadingContacts = false;
      }
    });
  }

  loadLeads(): void {
    this.isLoadingLeads = true;
    this.errorLeads = '';
    this.crmService.listLeads(this.leadsPageNumber, this.pageSize).subscribe({
      next: (page) => {
        this.leadsPage = page;
        this.isLoadingLeads = false;
      },
      error: (err) => {
        this.errorLeads = getErrorMessage(err, 'Error al cargar leads');
        this.notification.error(this.errorLeads);
        this.isLoadingLeads = false;
      }
    });
  }

  get contacts(): Contact[] {
    return this.contactsPage?.content ?? [];
  }

  get leads(): Lead[] {
    return this.leadsPage?.content ?? [];
  }

  get contactsTotalPages(): number {
    return this.contactsPage?.totalPages ?? 0;
  }

  get leadsTotalPages(): number {
    return this.leadsPage?.totalPages ?? 0;
  }

  goToContactsPage(p: number): void {
    this.contactsPageNumber = p;
    this.loadContacts();
  }

  goToLeadsPage(p: number): void {
    this.leadsPageNumber = p;
    this.loadLeads();
  }

  displayContactName(c: Contact): string {
    return c.displayName || c.email || c.phone || `Contacto #${c.id}`;
  }
}
