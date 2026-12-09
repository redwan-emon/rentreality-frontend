
import {
  Component,
  OnInit,
  inject,
  signal
} from '@angular/core';

import {
  FormBuilder,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';

import { HttpErrorResponse } from '@angular/common/http';
import { Toast } from '../../services/toast';

import {
  ActivatedRoute,
  Router,
  RouterLink
} from '@angular/router';

import {
  Property,
  PropertyWritePayload
} from '../../services/property';

import type {
  PropertyListing
} from '../../models/property.model';

@Component({
  selector: 'app-property-form',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './property-form.html',
  styleUrl: './property-form.css'
})
export class PropertyForm implements OnInit {

  private readonly fb = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly propertyService = inject(Property);
  private readonly toast = inject(Toast);

  private originalProperty: PropertyListing | null = null;

  readonly propertyId =
    this.route.snapshot.paramMap.get('propertyId');

  readonly isEditing = this.propertyId !== null;

  readonly isLoading = signal(this.isEditing);
  readonly isReady = signal(!this.isEditing);
  readonly isSaving = signal(false);
  readonly isDeleting = signal(false);
  readonly errorMessage = signal('');

  readonly form = this.fb.nonNullable.group({

    propertyId: ['', [
      Validators.required,
      Validators.pattern(/^PROP[A-Za-z0-9_-]+$/)
    ]],

    propertyName: ['', [
      Validators.required,
      Validators.maxLength(100)
    ]],

    propertyType: ['Flat', Validators.required],

    area: ['', Validators.required],
    city: ['London', Validators.required],
    country: ['UK', Validators.required],
    postcodeArea: [''],

    bedrooms: [1, [
      Validators.required,
      Validators.min(1)
    ]],

    bathrooms: [1, [
      Validators.required,
      Validators.min(1)
    ]],

    floorArea: [50, [
      Validators.required,
      Validators.min(1)
    ]],

    furnished: [false],
    amenities: ['']
  });

  ngOnInit(): void {

    if (!this.isEditing || !this.propertyId) {
      return;
    }

    this.propertyService.getPropertyById(this.propertyId)
      .subscribe({
        next: (response) => {

          const property = response.property;
          this.originalProperty = property;

          this.form.patchValue({
            propertyId: property.property_id,
            propertyName: property.property_name,
            propertyType: property.property_type,
            area: property.location.area,
            city: property.location.city,
            country: property.location.country,
            postcodeArea:
              property.location.postcode_area ?? '',
            bedrooms: property.property_details.bedrooms,
            bathrooms: property.property_details.bathrooms,
            floorArea:
              property.property_details.floor_area_sqm,
            furnished: property.property_details.furnished,
            amenities: (property.amenities ?? []).join(', ')
          });

          this.isReady.set(true);
          this.isLoading.set(false);
        },

        error: (error: HttpErrorResponse) => {
          this.handleError(error);
          this.isLoading.set(false);
        }
      });
  }

  save(): void {

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.errorMessage.set(
        'Please complete all required fields correctly.'
      );
      return;
    }

    if (this.isSaving() || this.isDeleting()) {
      return;
    }

    if (this.isEditing && !this.originalProperty) {
      return;
    }

    this.errorMessage.set('');
    this.isSaving.set(true);

    const values = this.form.getRawValue();

    const payload: PropertyWritePayload = {
      property_name: values.propertyName.trim(),
      property_type: values.propertyType.trim(),

      location: {
        ...(this.originalProperty?.location ?? {}),
        area: values.area.trim(),
        city: values.city.trim(),
        country: values.country.trim(),
        postcode_area: values.postcodeArea.trim()
      },

      property_details: {
        ...(this.originalProperty?.property_details ?? {}),
        bedrooms: values.bedrooms,
        bathrooms: values.bathrooms,
        floor_area_sqm: values.floorArea,
        furnished: values.furnished
      },

      features: this.originalProperty?.features ?? {},

      amenities: values.amenities
        .split(',')
        .map(item => item.trim())
        .filter(item => item.length > 0)
    };

    const id = this.isEditing && this.propertyId
      ? this.propertyId
      : values.propertyId.trim();

    const request$ = this.isEditing && this.propertyId
      ? this.propertyService.updateProperty(
          this.propertyId,
          payload
        )
      : this.propertyService.createProperty({
          property_id: id,
          ...payload
        });

    request$.subscribe({
      
next: () => {
  this.isSaving.set(false);

  this.toast.show(
    this.isEditing
      ? 'Property updated successfully!'
      : 'New property created successfully!'
  );

  void this.router.navigate([
    '/properties',
    id
  ]);
},


      error: (error: HttpErrorResponse) => {
        this.isSaving.set(false);
        this.handleError(error);
      }
    });
  }

  removeProperty(): void {

    if (!this.isEditing || !this.propertyId) {
      return;
    }

    if (this.isSaving() || this.isDeleting()) {
      return;
    }

    const confirmed = window.confirm(
      `Permanently delete property ${this.propertyId}? ` +
      'This action cannot be undone.'
    );

    if (!confirmed) {
      return;
    }

    this.isDeleting.set(true);
    this.errorMessage.set('');

    this.propertyService.deleteProperty(this.propertyId)
      .subscribe({
        next: () => {
        this.isDeleting.set(false);

        this.toast.show(
            'Property deleted successfully!'
        );

        void this.router.navigateByUrl('/');
        },

      });
  }

  private handleError(error: HttpErrorResponse): void {

    if (error.status === 0) {
      this.errorMessage.set(
        'Cannot connect to Flask. Check the backend server.'
      );
    } else if (
      error.status === 401 ||
      error.status === 422
    ) {
      this.errorMessage.set(
        'Your session may have expired. Sign in again.'
      );
    } else if (error.status === 409) {
      this.errorMessage.set(
        'This Property ID already exists. Enter another ID.'
      );
    } else if (error.status === 404) {
      this.errorMessage.set('Property not found.');
    } else {
      this.errorMessage.set(
        typeof error.error?.message === 'string'
          ? error.error.message
          : 'The operation failed. Please try again.'
      );
    }
    this.toast.show(this.errorMessage(), 'error');
  }
}
