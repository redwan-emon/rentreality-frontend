import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Home } from './home';
import { Auth } from '../../services/auth';

describe('RentReality Home', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Home],
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: Auth, useValue: { isLoggedIn: () => false } }
      ]
    }).compileComponents();
  });

  it('should load and display API property results', () => {
    const fixture = TestBed.createComponent(Home);
    fixture.detectChanges();

    const httpMock = TestBed.inject(HttpTestingController);
    const request = httpMock.expectOne(
      'http://127.0.0.1:5000/api/v1.0/properties'
    );
    expect(request.request.method).toBe('GET');

    request.flush({
      status: 'success',
      page: 1,
      page_size: 10,
      total_properties: 0,
      properties: []
    });

    fixture.detectChanges();
    expect(fixture.componentInstance).toBeTruthy();
    expect(fixture.componentInstance.isLoading()).toBe(false);
    expect(fixture.componentInstance.totalProperties()).toBe(0);
    httpMock.verify();
  });
});
