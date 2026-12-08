
import { Component, OnInit, inject, signal } from '@angular/core';
import { Property } from '../../services/property';
import type { PropertyListing } from '../../models/property.model';

@Component({
  selector: 'app-home',
  imports: [],
  templateUrl: './home.html',
  styleUrl: './home.css'
})
export class Home implements OnInit {

  private readonly propertyService = inject(Property);

  readonly properties = signal<PropertyListing[]>([]);
  readonly isLoading = signal(true);
  readonly errorMessage = signal('');
  readonly totalProperties = signal(0);

  ngOnInit(): void {
    this.propertyService.getProperties().subscribe({
      next: (response) => {
        this.properties.set(response.properties);
        this.totalProperties.set(response.total_properties);
        this.isLoading.set(false);

        console.log('Properties loaded:', this.properties().length);
        console.log('Property data:', this.properties());
      },
      error: (error) => {
        this.errorMessage.set('Unable to load properties.');
        this.isLoading.set(false);

        console.error('RentReality API Error:', error);
      }
    });
  }
}
