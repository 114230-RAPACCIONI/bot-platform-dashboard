import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-skeleton',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="skeleton" [class.skeleton--text]="type === 'text'" [class.skeleton--circle]="type === 'circle'" [class.skeleton--card]="type === 'card'" [style.width]="width" [style.height]="height" [style.border-radius]="type === 'circle' ? '50%' : null">
    </div>
  `,
  styles: [`
    .skeleton {
      background: linear-gradient(90deg, var(--gray-200, #e2e8f0) 25%, var(--gray-100, #f1f5f9) 50%, var(--gray-200, #e2e8f0) 75%);
      background-size: 200% 100%;
      animation: skeleton-shine 1.2s ease-in-out infinite;
    }
    .skeleton--text {
      height: 1em;
      border-radius: 4px;
    }
    .skeleton--circle {
      border-radius: 50%;
      min-width: 40px;
      min-height: 40px;
    }
    .skeleton--card {
      border-radius: var(--card-radius, 12px);
      min-height: 120px;
    }
    @keyframes skeleton-shine {
      0% { background-position: 200% 0; }
      100% { background-position: -200% 0; }
    }
  `]
})
export class SkeletonComponent {
  @Input() type: 'text' | 'circle' | 'card' = 'text';
  @Input() width: string | null = null;
  @Input() height: string | null = null;
}
