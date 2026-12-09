import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { PropertyForm } from './property-form';

describe('RentReality Property Form', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PropertyForm],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()]
    }).compileComponents();
  });

  it('should initialise an empty, invalid create-property form', () => {
    const fixture = TestBed.createComponent(PropertyForm);
    fixture.detectChanges();

    expect(fixture.componentInstance).toBeTruthy();
    expect(fixture.componentInstance.isEditing).toBe(false);
    expect(fixture.componentInstance.isReady()).toBe(true);
    expect(fixture.componentInstance.form.invalid).toBe(true);
  });
});
