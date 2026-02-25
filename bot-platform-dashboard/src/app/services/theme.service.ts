import { Injectable } from '@angular/core';

const STORAGE_KEY = 'bot-platform-theme';

@Injectable({ providedIn: 'root' })
export class ThemeService {
  private _dark = false;

  get isDark(): boolean {
    return this._dark;
  }

  constructor() {
    if (typeof window !== 'undefined' && typeof document !== 'undefined') {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored === 'dark') {
        this._dark = true;
        document.body.classList.add('theme-dark');
      } else if (stored === 'light') {
        this._dark = false;
        document.body.classList.remove('theme-dark');
      } else {
        const prefers = window.matchMedia('(prefers-color-scheme: dark)').matches;
        this._dark = prefers;
        if (prefers) document.body.classList.add('theme-dark');
        else document.body.classList.remove('theme-dark');
      }
    }
  }

  setDark(value: boolean): void {
    this._dark = value;
    if (typeof document !== 'undefined') {
      if (value) {
        document.body.classList.add('theme-dark');
        localStorage.setItem(STORAGE_KEY, 'dark');
      } else {
        document.body.classList.remove('theme-dark');
        localStorage.setItem(STORAGE_KEY, 'light');
      }
    }
  }

  toggle(): boolean {
    this.setDark(!this._dark);
    return this._dark;
  }
}
