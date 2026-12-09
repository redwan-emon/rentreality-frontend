
import {
  beforeEach,
  afterEach,
  describe,
  expect,
  it
} from 'vitest';

import { TestBed } from '@angular/core/testing';

import {
  provideHttpClient
} from '@angular/common/http';

import {
  HttpTestingController,
  provideHttpClientTesting
} from '@angular/common/http/testing';

import { HttpErrorResponse } from '@angular/common/http';

import {
  Property,
  PropertyCreatePayload
} from './property';

describe('RentReality Property Service', () => {

  let service: Property;
  let httpMock: HttpTestingController;

  const apiUrl =
    'http://127.0.0.1:5000/api/v1.0/properties';

  const testProperty: PropertyCreatePayload = {
    property_id: 'PROP0100',
    property_name: 'Greenwich Test Apartment',
    property_type: 'Flat',

    location: {
      area: 'Greenwich',
      city: 'London',
      country: 'UK'
    },

    property_details: {
      bedrooms: 2,
      bathrooms: 1,
      floor_area_sqm: 75,
      furnished: true
    },

    features: {},
    amenities: ['Parking', 'Balcony']
  };

  beforeEach(() => {

    TestBed.configureTestingModule({
      providers: [
        Property,
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    });

    service = TestBed.inject(Property);

    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  // TEST 1 - Service creation
  it('should create the Property Service', () => {
    expect(service).toBeTruthy();
  });

  // TEST 2 - Retrieve all properties
  it('should retrieve all properties using GET', () => {

    let total = 0;

    service.getProperties().subscribe(response => {
      total = response.total_properties;
    });

    const request = httpMock.expectOne(apiUrl);

    expect(request.request.method).toBe('GET');

    request.flush({
      status: 'success',
      page: 1,
      page_size: 10,
      total_properties: 8,
      properties: []
    });

    expect(total).toBe(8);
  });

  // TEST 3 - Property filtering
  it('should send area and bedroom filters', () => {

    service.getProperties({
      area: 'Canary Wharf',
      bedrooms: 3
    }).subscribe();

    const request = httpMock.expectOne(
      req => req.url === apiUrl
    );

    expect(request.request.method).toBe('GET');

    expect(
      request.request.params.get('area')
    ).toBe('Canary Wharf');

    expect(
      request.request.params.get('bedrooms')
    ).toBe('3');

    request.flush({
      status: 'success',
      page: 1,
      page_size: 10,
      total_properties: 0,
      properties: []
    });
  });

  // TEST 4 - Retrieve property by ID
  it('should retrieve a property using its ID', () => {

    let returnedId = '';

    service.getPropertyById('PROP0100')
      .subscribe(response => {
        returnedId = response.property.property_id;
      });

    const request = httpMock.expectOne(
      `${apiUrl}/PROP0100`
    );

    expect(request.request.method).toBe('GET');

    request.flush({
      status: 'success',
      property: testProperty
    });

    expect(returnedId).toBe('PROP0100');
  });

  // TEST 5 - Create property
  it('should create a property using POST', () => {

    let message = '';

    service.createProperty(testProperty)
      .subscribe(response => {
        message = response.message;
      });

    const request = httpMock.expectOne(apiUrl);

    expect(request.request.method).toBe('POST');

    expect(request.request.body).toEqual(testProperty);

    request.flush({
      status: 'success',
      message: 'Property created successfully',
      property: testProperty
    });

    expect(message).toBe(
      'Property created successfully'
    );
  });

  // TEST 6 - Update property
  it('should update a property using PUT', () => {

    const updatedProperty = {
      property_name: 'Updated Greenwich Apartment',
      property_type: 'Flat',

      location: testProperty.location,

      property_details: {
        ...testProperty.property_details,
        bedrooms: 3
      },

      features: {},
      amenities: ['Parking', 'Balcony']
    };

    service.updateProperty(
      'PROP0100',
      updatedProperty
    ).subscribe();

    const request = httpMock.expectOne(
      `${apiUrl}/PROP0100`
    );

    expect(request.request.method).toBe('PUT');

    expect(
      request.request.body.property_details.bedrooms
    ).toBe(3);

    request.flush({
      status: 'success',
      message: 'Property updated successfully',
      property_id: 'PROP0100'
    });
  });

  // TEST 7 - Delete property
  it('should delete a property using DELETE', () => {

    let message = '';

    service.deleteProperty('PROP0100')
      .subscribe(response => {
        message = response.message;
      });

    const request = httpMock.expectOne(
      `${apiUrl}/PROP0100`
    );

    expect(request.request.method).toBe('DELETE');

    request.flush({
      status: 'success',
      message: 'Property deleted successfully',
      property_id: 'PROP0100'
    });

    expect(message).toBe(
      'Property deleted successfully'
    );
  });

  // TEST 8 - Handle duplicate property IDs
  it('should handle a duplicate property error', () => {

    let errorStatus = 0;

    service.createProperty(testProperty)
      .subscribe({
        error: (error: HttpErrorResponse) => {
          errorStatus = error.status;
        }
      });

    const request = httpMock.expectOne(apiUrl);

    expect(request.request.method).toBe('POST');

    request.flush(
      {
        status: 'error',
        message: 'Property ID already exists'
      },
      {
        status: 409,
        statusText: 'Conflict'
      }
    );

    expect(errorStatus).toBe(409);
  });

});
