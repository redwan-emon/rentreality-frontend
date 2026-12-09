
import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

import type {
  PropertyApiResponse,
  PropertyDetailResponse,
  PropertyListing,
  PropertyLocation,
  PropertyDetails
} from '../models/property.model';

export interface PropertyFilters {
  area?: string;
  bedrooms?: number;
}

export interface PropertyWritePayload {
  property_name: string;
  property_type: string;
  location: PropertyLocation;
  property_details: PropertyDetails;
  features: Record<string, unknown>;
  amenities: string[];
}

export interface PropertyCreatePayload extends PropertyWritePayload {
  property_id: string;
}

export interface PropertyMutationResponse {
  status: string;
  message: string;
  property_id?: string;
  property?: PropertyListing;
}

@Injectable({
  providedIn: 'root'
})
export class Property {

  private readonly http = inject(HttpClient);

  private readonly apiUrl =
    'http://127.0.0.1:5000/api/v1.0/properties';

  getProperties(
    filters: PropertyFilters = {}
  ): Observable<PropertyApiResponse> {

    let params = new HttpParams();

    if (filters.area?.trim()) {
      params = params.set('area', filters.area.trim());
    }

    if (filters.bedrooms !== undefined) {
      params = params.set(
        'bedrooms',
        filters.bedrooms.toString()
      );
    }

    return this.http.get<PropertyApiResponse>(
      this.apiUrl,
      { params }
    );
  }

  getPropertyById(
    propertyId: string
  ): Observable<PropertyDetailResponse> {

    return this.http.get<PropertyDetailResponse>(
      `${this.apiUrl}/${encodeURIComponent(propertyId)}`
    );
  }

  createProperty(
    data: PropertyCreatePayload
  ): Observable<PropertyMutationResponse> {

    return this.http.post<PropertyMutationResponse>(
      this.apiUrl,
      data
    );
  }

  updateProperty(
    propertyId: string,
    data: PropertyWritePayload
  ): Observable<PropertyMutationResponse> {

    return this.http.put<PropertyMutationResponse>(
      `${this.apiUrl}/${encodeURIComponent(propertyId)}`,
      data
    );
  }

  deleteProperty(
    propertyId: string
  ): Observable<PropertyMutationResponse> {

    return this.http.delete<PropertyMutationResponse>(
      `${this.apiUrl}/${encodeURIComponent(propertyId)}`
    );
  }
}
