import { Component, OnInit } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { CommonModule, DatePipe } from '@angular/common';
import { OrganizationService } from '../../services/organization.service';
import { NotificationService } from '../../services/notification.service';
import { Organization, CreateOrganizationRequest } from '../../models/organization.model';
import { getErrorMessage } from '../../utils/error.utils';
import { SkeletonBlocksComponent } from '../../components/common/skeleton/skeleton-blocks.component';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';

@Component({
  selector: 'app-organizations-page',
  standalone: true,
  imports: [RouterModule, CommonModule, DatePipe, ReactiveFormsModule, SkeletonBlocksComponent],
  templateUrl: './organizations-page.component.html',
  styleUrl: './organizations-page.component.css'
})
export class OrganizationsPageComponent implements OnInit {
  organizations: Organization[] = [];
  isLoading = true;
  errorMessage = '';
  showCreateModal = false;
  createForm: FormGroup;
  isCreating = false;

  constructor(
    private organizationService: OrganizationService,
    private notification: NotificationService,
    private router: Router,
    private fb: FormBuilder
  ) {
    this.createForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(200)]],
      slug: ['', [Validators.maxLength(100), Validators.pattern(/^[a-z0-9-]*$/)]]
    });
  }

  ngOnInit(): void {
    this.loadOrganizations();
  }

  loadOrganizations(): void {
    this.isLoading = true;
    this.organizationService.list().subscribe({
      next: (list) => {
        this.organizations = list;
        this.isLoading = false;
      },
      error: (err) => {
        this.errorMessage = getErrorMessage(err, 'Error al cargar organizaciones');
        this.notification.error(this.errorMessage);
        this.isLoading = false;
      }
    });
  }

  goToDetail(id: number): void {
    this.router.navigate(['/organizations', id]);
  }

  openCreateModal(): void {
    this.createForm.reset({ name: '', slug: '' });
    this.showCreateModal = true;
  }

  closeCreateModal(): void {
    if (!this.isCreating) this.showCreateModal = false;
  }

  onNameChange(): void {
    const name = this.createForm.get('name')?.value as string;
    if (name && !this.createForm.get('slug')?.dirty) {
      const slug = name.toLowerCase()
        .replace(/\s+/g, '-')
        .replace(/[^a-z0-9-]/g, '');
      this.createForm.patchValue({ slug: slug.slice(0, 100) });
    }
  }

  onCreate(): void {
    if (this.createForm.invalid) {
      this.createForm.markAllAsTouched();
      return;
    }
    this.isCreating = true;
    const req: CreateOrganizationRequest = {
      name: this.createForm.value.name.trim(),
      slug: this.createForm.value.slug?.trim() || undefined
    };
    this.organizationService.create(req).subscribe({
      next: (org) => {
        this.notification.success('Organización creada');
        this.showCreateModal = false;
        this.isCreating = false;
        this.loadOrganizations();
        this.router.navigate(['/organizations', org.id]);
      },
      error: (err) => {
        this.notification.error(getErrorMessage(err, 'Error al crear la organización'));
        this.isCreating = false;
      }
    });
  }
}
