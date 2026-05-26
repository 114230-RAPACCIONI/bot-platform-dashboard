import { Component, ElementRef, HostListener, ViewChild, OnInit, OnDestroy } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../../services/auth.service';
import { SidebarService } from '../../../services/sidebar.service';
import { ThemeService } from '../../../services/theme.service';
import { BreadcrumbComponent } from '../breadcrumb/breadcrumb.component';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [RouterModule, CommonModule, BreadcrumbComponent],
  templateUrl: './header.component.html'
})
export class HeaderComponent implements OnInit, OnDestroy {
  isUserMenuOpen = false;
  isNotificationsOpen = false;
  userInitial = 'U';
  isMobile = false;

  private resizeHandler: (() => void) | null = null;

  @ViewChild('userMenuRef') userMenuRef?: ElementRef<HTMLElement>;
  @ViewChild('notifRef') notifRef?: ElementRef<HTMLElement>;

  constructor(
    private router: Router,
    private authService: AuthService,
    private sidebarService: SidebarService,
    public themeService: ThemeService
  ) {}

  ngOnInit(): void {
    this.authService.getCurrentUser().subscribe({
      next: (user) => {
        if (user?.name?.trim()) {
          this.userInitial = user.name.trim().charAt(0).toUpperCase();
        } else if (user?.email) {
          this.userInitial = user.email.charAt(0).toUpperCase();
        }
      },
      error: () => {}
    });
    this.isMobile = typeof window !== 'undefined' && window.innerWidth < 768;
    if (typeof window !== 'undefined') {
      this.resizeHandler = () => { this.isMobile = window.innerWidth < 768; };
      window.addEventListener('resize', this.resizeHandler);
    }
  }

  ngOnDestroy(): void {
    if (this.resizeHandler && typeof window !== 'undefined') {
      window.removeEventListener('resize', this.resizeHandler);
      this.resizeHandler = null;
    }
  }

  openSidebar(): void {
    this.sidebarService.open();
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    const target = event.target as Node;
    if (this.isUserMenuOpen && this.userMenuRef?.nativeElement && !this.userMenuRef.nativeElement.contains(target)) {
      this.closeUserMenu();
    }
    if (this.isNotificationsOpen && this.notifRef?.nativeElement && !this.notifRef.nativeElement.contains(target)) {
      this.isNotificationsOpen = false;
    }
  }

  toggleUserMenu(): void {
    this.isUserMenuOpen = !this.isUserMenuOpen;
    if (this.isUserMenuOpen) this.isNotificationsOpen = false;
  }

  toggleNotifications(): void {
    this.isNotificationsOpen = !this.isNotificationsOpen;
    if (this.isNotificationsOpen) this.isUserMenuOpen = false;
  }

  closeUserMenu(): void {
    this.isUserMenuOpen = false;
  }

  logout(): void {
    this.closeUserMenu();
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
