import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { SubscriptionService } from '../../../services/subscription.service';
import { SidebarService } from '../../../services/sidebar.service';
import { AuthService } from '../../../services/auth.service';
import { SubscriptionPlan } from '../../../models/subscription.model';
import { PlanLabelPipe } from '../../../pipes/plan-label.pipe';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [RouterModule, CommonModule, PlanLabelPipe],
  templateUrl: './sidebar.component.html'
})
export class SidebarComponent implements OnInit, OnDestroy {
  currentPlan: SubscriptionPlan = SubscriptionPlan.FREE;
  isOpen = false;
  isMobile = false;
  private resizeListener = (): void => this.checkMobile();
  private destroy$ = new Subject<void>();

  constructor(
    private subscriptionService: SubscriptionService,
    private sidebarService: SidebarService,
    public authService: AuthService
  ) {}

  ngOnInit(): void {
    this.loadCurrentSubscription();
    this.checkMobile();
    window.addEventListener('resize', this.resizeListener);
    this.sidebarService.openRequest$
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => { this.isOpen = true; });
  }

  ngOnDestroy(): void {
    window.removeEventListener('resize', this.resizeListener);
    this.destroy$.next();
    this.destroy$.complete();
  }

  checkMobile(): void {
    this.isMobile = window.innerWidth < 768;
    if (!this.isMobile) this.isOpen = false;
  }

  toggleSidebar(): void {
    this.isOpen = !this.isOpen;
  }

  closeSidebar(): void {
    this.isOpen = false;
  }

  closeSidebarOnNav(): void {
    if (this.isMobile) this.isOpen = false;
  }

  loadCurrentSubscription(): void {
    this.subscriptionService.getCurrentSubscription().subscribe({
      next: (subscription) => {
        this.currentPlan = subscription.plan;
      },
      error: () => {}
    });
  }
}
