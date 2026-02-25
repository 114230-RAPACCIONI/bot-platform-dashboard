import { Injectable } from '@angular/core';
import { Subject } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class SidebarService {
  private openRequest = new Subject<void>();
  openRequest$ = this.openRequest.asObservable();

  open(): void {
    this.openRequest.next();
  }
}
