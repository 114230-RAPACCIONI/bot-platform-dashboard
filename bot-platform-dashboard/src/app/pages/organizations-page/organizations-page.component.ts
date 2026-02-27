import { Component, OnInit } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { CommonModule, DatePipe } from '@angular/common';
import { OrganizationService } from '../../services/organization.service';
import { NotificationService } from '../../services/notification.service';
import { Organization } from '../../models/organization.model';
import { getErrorMessage } from '../../utils/error.utils';
import { SkeletonBlocksComponent } from '../../components/common/skeleton/skeleton-blocks.component';

@Component({
  selector: 'app-organizations-page',
  standalone: true,
  imports: [RouterModule, CommonModule, DatePipe, SkeletonBlocksComponent],
  templateUrl: './organizations-page.component.html',
  styleUrl: './organizations-page.component.css'
})
export class OrganizationsPageComponent implements OnInit {
  organizations: Organization[] = [];
  isLoading = true;
  errorMessage = '';

  constructor(
    private organizationService: OrganizationService,
    private notification: NotificationService,
    private router: Router
  ) {}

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
}
