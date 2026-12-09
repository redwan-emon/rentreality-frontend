
import {
  Component,
  OnInit,
  inject,
  signal
} from '@angular/core';

import { KeyValuePipe } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Property } from '../../services/property';
import { Auth } from '../../services/auth';
import { Favorites } from '../../services/favorites';

import type {
  PropertyListing
} from '../../models/property.model';

@Component({
  selector: 'app-property-details',
  imports: [RouterLink, KeyValuePipe],
  templateUrl: './property-details.html',
  styleUrl: './property-details.css'
})
export class PropertyDetails implements OnInit {

  readonly favorites = inject(Favorites);
  private readonly route = inject(ActivatedRoute);
  private readonly propertyService = inject(Property);
  readonly isLoggedIn = inject(Auth).isLoggedIn;

  readonly property = signal<PropertyListing | null>(null);
  readonly isLoading = signal(true);
  readonly errorMessage = signal('');

  ngOnInit(): void {
    const propertyId =
      this.route.snapshot.paramMap.get('propertyId');

    if (!propertyId) {
      this.errorMessage.set('Invalid property ID.');
      this.isLoading.set(false);
      return;
    }

    this.propertyService.getPropertyById(propertyId)
      .subscribe({
        next: (response) => {
          this.property.set(response.property);
          this.isLoading.set(false);
        },

        error: (error) => {
          if (error.status === 404) {
            this.errorMessage.set('Property not found.');
          } else {
            this.errorMessage.set(
              'Unable to load property details. Please try again.'
            );
          }

          this.isLoading.set(false);
          console.error('Property details error:', error);
        }
      });
  }
}
