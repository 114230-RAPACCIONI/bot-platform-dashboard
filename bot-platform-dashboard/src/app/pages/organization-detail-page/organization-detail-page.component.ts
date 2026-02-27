import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { CommonModule, DatePipe } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth.service';
import { OrganizationService } from '../../services/organization.service';
import { NotificationService } from '../../services/notification.service';
import { Organization, OrganizationMember, AddMemberRequest, OrganizationRole } from '../../models/organization.model';
import { getErrorMessage } from '../../utils/error.utils';
import { SkeletonBlocksComponent } from '../../components/common/skeleton/skeleton-blocks.component';

@Component({
  selector: 'app-organization-detail-page',
  standalone: true,
  imports: [RouterModule, CommonModule, ReactiveFormsModule, DatePipe, SkeletonBlocksComponent],
  templateUrl: './organization-detail-page.component.html',
  styleUrl: './organization-detail-page.component.css'
})
export class OrganizationDetailPageComponent implements OnInit {
  org: Organization | null = null;
  members: OrganizationMember[] = [];
  isLoading = true;
  showInviteModal = false;
  inviteForm: FormGroup;
  isAdding = false;
  currentUserId: number | null = null;
  roleOptions = [OrganizationRole.VIEWER, OrganizationRole.MEMBER, OrganizationRole.ADMIN];

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private authService: AuthService,
    private organizationService: OrganizationService,
    private fb: FormBuilder,
    private notification: NotificationService
  ) {
    this.inviteForm = this.fb.group({
      emailOrUserId: ['', Validators.required],
      role: [OrganizationRole.MEMBER, Validators.required]
    });
  }

  ngOnInit(): void {
    this.authService.getCurrentUser().subscribe({
      next: (user) => { this.currentUserId = user.userId; },
      error: () => {}
    });
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.loadOrganization(+id);
      this.loadMembers(+id);
    }
  }

  /** Rol del usuario actual en esta organización (según miembros cargados). */
  get myRole(): OrganizationRole | null {
    if (this.currentUserId == null || !this.members.length) return null;
    const me = this.members.find(m => m.userId === this.currentUserId);
    return me ? me.role : null;
  }

  /** Solo OWNER o ADMIN pueden invitar. */
  get canInvite(): boolean {
    const r = this.myRole;
    return r === OrganizationRole.OWNER || r === OrganizationRole.ADMIN;
  }

  /** Puede quitar: ADMIN/OWNER a otros (no al OWNER), o el propio usuario (salir). */
  canRemoveMember(m: OrganizationMember): boolean {
    if (m.role === OrganizationRole.OWNER) return false;
    if (m.userId === this.currentUserId) return true;
    const r = this.myRole;
    return r === OrganizationRole.OWNER || r === OrganizationRole.ADMIN;
  }

  loadOrganization(id: number): void {
    this.isLoading = true;
    this.organizationService.getById(id).subscribe({
      next: (o) => {
        this.org = o;
        this.isLoading = false;
      },
      error: (err) => {
        this.notification.error(getErrorMessage(err, 'Error al cargar'));
        this.isLoading = false;
      }
    });
  }

  loadMembers(orgId: number): void {
    this.organizationService.getMembers(orgId).subscribe({
      next: (list) => (this.members = list),
      error: () => {}
    });
  }

  openInviteModal(): void {
    this.inviteForm.reset({ emailOrUserId: '', role: OrganizationRole.MEMBER });
    this.showInviteModal = true;
  }

  closeInviteModal(): void {
    if (!this.isAdding) this.showInviteModal = false;
  }

  onInvite(): void {
    if (!this.org || this.inviteForm.invalid) return;
    this.isAdding = true;
    const req: AddMemberRequest = this.inviteForm.value;
    this.organizationService.addMember(this.org.id, req).subscribe({
      next: () => {
        this.notification.success('Miembro invitado');
        this.showInviteModal = false;
        this.isAdding = false;
        this.loadMembers(this.org!.id);
      },
      error: (err) => {
        this.notification.error(getErrorMessage(err, 'Error al invitar'));
        this.isAdding = false;
      }
    });
  }

  removeMember(userId: number): void {
    if (!this.org || !confirm('Quitar a este miembro?')) return;
    this.organizationService.removeMember(this.org.id, userId).subscribe({
      next: () => {
        this.notification.success('Miembro eliminado');
        this.loadMembers(this.org!.id);
      },
      error: (err) => this.notification.error(getErrorMessage(err, 'Error'))
    });
  }

  get roleLabels(): Record<string, string> {
    return { OWNER: 'Owner', ADMIN: 'Admin', MEMBER: 'Miembro', VIEWER: 'Viewer' };
  }
}
