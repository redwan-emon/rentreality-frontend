
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import type { PropertyApiResponse } from '../models/property.model';

@Injectable({
  providedIn: 'root'
})
export class Property {

  private readonly http = inject(HttpClient);

  private readonly apiUrl =
    'http://127.0.0.1:5000/api/v1.0/properties';

  getProperties(): Observable<PropertyApiResponse> {
    return this.http.get<PropertyApiResponse>(this.apiUrl);
  }

}
