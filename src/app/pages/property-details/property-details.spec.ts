import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { PropertyDetails } from './property-details';

describe('RentReality Property Details', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PropertyDetails],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()]
    }).compileComponents();
  });

  it('should show an error when there is no property ID in the route', () => {
    const fixture = TestBed.createComponent(PropertyDetails);
    fixture.detectChanges();

    expect(fixture.componentInstance).toBeTruthy();
    expect(fixture.componentInstance.isLoading()).toBe(false);
    expect(fixture.componentInstance.errorMessage()).toBe('Invalid property ID.');
  });
});
