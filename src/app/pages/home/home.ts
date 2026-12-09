
import {Component, OnInit, DestroyRef, PLATFORM_ID, computed, inject, signal} from '@angular/core';
import { RouterLink } from '@angular/router';
import { Auth } from '../../services/auth';
import type { UserProfile } from '../../services/auth';
import { Favorites } from '../../services/favorites';
import { isPlatformBrowser } from '@angular/common';

import {
  Property,
  PropertyFilters
} from '../../services/property';

import type {
  PropertyListing
} from '../../models/property.model';

@Component({
  selector: 'app-home',
  imports: [RouterLink],
  templateUrl: './home.html',
  styleUrl: './home.css'
})
export class Home implements OnInit {

  private readonly propertyService = inject(Property);

  // Property data
  readonly properties = signal<PropertyListing[]>([]);
  readonly isLoading = signal(true);
  readonly errorMessage = signal('');
  readonly totalProperties = signal(0);

  // Search fields
  readonly searchArea = signal('');
  readonly searchBedrooms = signal('');

  ngOnInit(): void {
    this.loadProperties();
    this.loadUserProfile();
  }

  // Retrieve properties from Flask
  loadProperties(filters: PropertyFilters = {}): void {

    this.isLoading.set(true);
    this.errorMessage.set('');

    this.propertyService.getProperties(filters).subscribe({

      next: (response) => {
        this.properties.set(response.properties);
        this.totalProperties.set(response.total_properties);
        this.isLoading.set(false);

        console.log(
          'Properties loaded:',
          this.properties().length
        );
      },

      error: (error) => {
        this.properties.set([]);
        this.totalProperties.set(0);
        this.errorMessage.set('Unable to load properties.');
        this.isLoading.set(false);

        console.error('RentReality API Error:', error);
      }

    });

  }

  // Search properties by location and bedrooms
  searchProperties(): void {

    const area = this.searchArea().trim();

    const bedroomValue = this.searchBedrooms();

    const bedrooms = bedroomValue
      ? Number(bedroomValue)
      : undefined;

    const filters: PropertyFilters = {
      area,
      bedrooms
    };

    this.loadProperties(filters);
  }


resetFilters(): void {
  this.searchArea.set('');
  this.searchBedrooms.set('');
  this.showSavedOnly.set(false);

  this.loadProperties();
}


private readonly authService = inject(Auth);

readonly isLoggedIn = this.authService.isLoggedIn;
readonly currentUser = signal<UserProfile | null>(null);

loadUserProfile(): void {
  if (!this.authService.isLoggedIn()) {
    return;
  }

  this.authService.getProfile().subscribe({
    next: (profile) => {
      this.currentUser.set(profile);
    },
    error: (error) => {
      if (error.status === 401) {
        this.authService.logout();
        this.currentUser.set(null);
      }
    }
  });
}

logout(): void {
  this.authService.logout();
  this.currentUser.set(null);
}


readonly favorites = inject(Favorites);

readonly showSavedOnly = signal(false);

readonly visibleProperties = computed(() => {
  const allProperties = this.properties();

  if (this.showSavedOnly()) {
    return allProperties.filter(
      property =>
        this.favorites.isSaved(property.property_id)
    );
  }

  return allProperties;
});

toggleSavedView(): void {
  this.showSavedOnly.update(current => !current);
}


readonly heroSlides = [
  {
    src: '/images/hero-1.jpg',
    label: 'Modern luxury home'
  },
  {
    src: '/images/hero-2.jpg',
    label: 'Contemporary property interior'
  },
  {
    src: '/images/hero-3.jpg',
    label: 'Elegant living space'
  }
];

readonly activeHeroSlide = signal(0);

private readonly platformId = inject(PLATFORM_ID);
private readonly destroyRef = inject(DestroyRef);

constructor() {
  if (isPlatformBrowser(this.platformId)) {
    const timer = setInterval(() => {
      this.nextHeroSlide();
    }, 5500);

    this.destroyRef.onDestroy(() => {
      clearInterval(timer);
    });
  }
}

nextHeroSlide(): void {
  this.activeHeroSlide.update(
    index => (index + 1) % this.heroSlides.length
  );
}

previousHeroSlide(): void {
  this.activeHeroSlide.update(
    index =>
      (index - 1 + this.heroSlides.length) %
      this.heroSlides.length
  );
}

goToHeroSlide(index: number): void {
  this.activeHeroSlide.set(index);
}




}

