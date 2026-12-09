
import { Injectable, signal } from '@angular/core';

export type ToastType = 'success' | 'error' | 'info';

export interface ToastMessage {
  message: string;
  type: ToastType;
}

@Injectable({
  providedIn: 'root'
})
export class Toast {

  readonly current = signal<ToastMessage | null>(null);

  private timeoutId: ReturnType<typeof setTimeout> | null = null;

  show(
    message: string,
    type: ToastType = 'success'
  ): void {

    if (this.timeoutId !== null) {
      clearTimeout(this.timeoutId);
    }

    this.current.set({ message, type });

    this.timeoutId = setTimeout(() => {
      this.dismiss();
    }, 4000);
  }

  dismiss(): void {

    if (this.timeoutId !== null) {
      clearTimeout(this.timeoutId);
      this.timeoutId = null;
    }

    this.current.set(null);
  }
}
