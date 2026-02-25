import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SkeletonComponent } from './skeleton.component';

@Component({
  selector: 'app-skeleton-blocks',
  standalone: true,
  imports: [CommonModule, SkeletonComponent],
  template: `
    @switch (variant) {
      @case ('metrics') {
        <div class="skeleton-block skeleton-metrics">
          @for (i of [1,2,3,4]; track i) {
            <div class="skeleton-metric">
              <app-skeleton type="circle" width="48px" height="48px" />
              <div class="skeleton-metric-text">
                <app-skeleton type="text" width="80px" height="14px" />
                <app-skeleton type="text" width="48px" height="20px" />
              </div>
            </div>
          }
        </div>
      }
      @case ('cards') {
        <div class="skeleton-block skeleton-cards">
          @for (i of [1,2,3]; track i) {
            <app-skeleton type="card" [height]="cardHeight" />
          }
        </div>
      }
      @case ('table') {
        <div class="skeleton-block skeleton-table">
          <div class="skeleton-table-row header">
            @for (i of [1,2,3,4]; track i) {
              <app-skeleton type="text" width="100%" height="14px" />
            }
          </div>
          @for (row of tableRows; track row) {
            <div class="skeleton-table-row">
              @for (i of [1,2,3,4]; track i) {
                <app-skeleton type="text" width="80%" height="12px" />
              }
            </div>
          }
        </div>
      }
      @case ('list') {
        <div class="skeleton-block skeleton-list">
          @for (i of [1,2,3,4,5]; track i) {
            <div class="skeleton-list-item">
              <app-skeleton type="circle" width="40px" height="40px" />
              <div class="skeleton-list-content">
                <app-skeleton type="text" width="60%" height="16px" />
                <app-skeleton type="text" width="40%" height="12px" />
              </div>
            </div>
          }
        </div>
      }
      @default {
        <div class="skeleton-block skeleton-default">
          <app-skeleton type="text" width="40%" height="20px" />
          <app-skeleton type="text" width="90%" height="14px" />
          <app-skeleton type="text" width="70%" height="14px" />
        </div>
      }
    }
  `,
  styles: [`
    .skeleton-block { padding: var(--spacing-xl); }
    .skeleton-metrics {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
      gap: var(--spacing-lg);
    }
    .skeleton-metric {
      display: flex;
      align-items: center;
      gap: var(--spacing-md);
    }
    .skeleton-metric-text { display: flex; flex-direction: column; gap: var(--spacing-sm); }
    .skeleton-cards {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
      gap: var(--spacing-lg);
    }
    .skeleton-table-row {
      display: grid;
      grid-template-columns: 2fr 1fr 1fr 1fr;
      gap: var(--spacing-lg);
      padding: var(--spacing-md) 0;
      border-bottom: 1px solid var(--gray-100);
    }
    .skeleton-table-row.header { padding-bottom: var(--spacing-md); }
    .skeleton-list { display: flex; flex-direction: column; gap: var(--spacing-md); }
    .skeleton-list-item {
      display: flex;
      align-items: center;
      gap: var(--spacing-md);
    }
    .skeleton-list-content { display: flex; flex-direction: column; gap: var(--spacing-xs); flex: 1; }
    .skeleton-default { display: flex; flex-direction: column; gap: var(--spacing-md); }
  `]
})
export class SkeletonBlocksComponent {
  @Input() variant: 'metrics' | 'cards' | 'table' | 'list' | 'default' = 'default';
  @Input() cardHeight = '140px';
  @Input() tableRows = [1, 2, 3, 4, 5];
}
