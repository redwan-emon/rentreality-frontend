
import {
  Injectable,
  PLATFORM_ID,
  computed,
  inject,
  signal
} from '@angular/core';

import { isPlatformBrowser } from '@angular/common';

@Injectable({
  providedIn: 'root'
})
export class Favorites {

  private readonly storageKey = 'rentreality_favorites';

  private readonly isBrowser =
    isPlatformBrowser(inject(PLATFORM_ID));

  readonly savedIds = signal<string[]>(this.readSavedIds());

  readonly count = computed(() => this.savedIds().length);

  isSaved(propertyId: string): boolean {
    return this.savedIds().includes(propertyId);
  }

  toggle(propertyId: string): void {
    const current = this.savedIds();

    const updated = current.includes(propertyId)
      ? current.filter(id => id !== propertyId)
      : [...current, propertyId];

    this.savedIds.set(updated);

    if (this.isBrowser) {
      try {
        localStorage.setItem(
          this.storageKey,
          JSON.stringify(updated)
        );
      } catch {
        console.warn('Could not save favourites to local storage.');
      }
    }
  }

  private readSavedIds(): string[] {
    if (!this.isBrowser) {
      return [];
    }

    try {
      const stored = localStorage.getItem(this.storageKey);

      const parsed: unknown = JSON.parse(stored ?? '[]');

      if (!Array.isArray(parsed)) {
        return [];
      }

      return parsed.filter(
        (id): id is string => typeof id === 'string'
      );
    } catch {
      return [];
    }
  }
}
