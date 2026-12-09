
import {
  beforeEach,
  afterEach,
  describe,
  expect,
  it
} from 'vitest';

import { TestBed } from '@angular/core/testing';

import {
  HttpClient,
  provideHttpClient,
  withInterceptors
} from '@angular/common/http';

import {
  HttpTestingController,
  provideHttpClientTesting
} from '@angular/common/http/testing';

import { Auth } from '../services/auth';
import { authInterceptor } from './auth.interceptor';

describe('RentReality JWT Interceptor', () => {

  let http: HttpClient;
  let httpMock: HttpTestingController;
  let token: string | null;

  const apiUrl =
    'http://127.0.0.1:5000/api/v1.0/';

  beforeEach(() => {

    token = null;

    TestBed.configureTestingModule({
      providers: [
        {
          provide: Auth,
          useValue: {
            getToken: () => token
          }
        },

        provideHttpClient(
          withInterceptors([authInterceptor])
        ),

        provideHttpClientTesting()
      ]
    });

    http = TestBed.inject(HttpClient);

    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  // TEST 1
  it('should attach a JWT to protected API requests', () => {

    token = 'test.jwt.token';

    http.get(`${apiUrl}auth/me`).subscribe();

    const request = httpMock.expectOne(
      `${apiUrl}auth/me`
    );

    expect(request.request.method).toBe('GET');

    expect(
      request.request.headers.get('Authorization')
    ).toBe('Bearer test.jwt.token');

    request.flush({});
  });

  // TEST 2
  it('should not attach a JWT when logged out', () => {

    http.get(`${apiUrl}auth/me`).subscribe();

    const request = httpMock.expectOne(
      `${apiUrl}auth/me`
    );

    expect(
      request.request.headers.has('Authorization')
    ).toBe(false);

    request.flush({});
  });

  // TEST 3
  it('should not attach a JWT to login requests', () => {

    token = 'test.jwt.token';

    http.post(`${apiUrl}auth/login`, {
      email: 'test@example.com',
      password: 'SecurePassword123!'
    }).subscribe();

    const request = httpMock.expectOne(
      `${apiUrl}auth/login`
    );

    expect(request.request.method).toBe('POST');

    expect(
      request.request.headers.has('Authorization')
    ).toBe(false);

    request.flush({});
  });

  // TEST 4
  it('should not attach a JWT to registration requests', () => {

    token = 'test.jwt.token';

    http.post(`${apiUrl}auth/register`, {
      username: 'TestUser',
      email: 'test@example.com',
      password: 'SecurePassword123!'
    }).subscribe();

    const request = httpMock.expectOne(
      `${apiUrl}auth/register`
    );

    expect(
      request.request.headers.has('Authorization')
    ).toBe(false);

    request.flush({});
  });

  // TEST 5
  it('should attach JWT to property modification requests', () => {

    token = 'test.jwt.token';

    const url = `${apiUrl}properties/PROP0100`;

    http.delete(url).subscribe();

    const request = httpMock.expectOne(url);

    expect(request.request.method).toBe('DELETE');

    expect(
      request.request.headers.get('Authorization')
    ).toBe('Bearer test.jwt.token');

    request.flush({
      status: 'success',
      message: 'Property deleted successfully'
    });
  });

  // TEST 6
  it('should not send JWT to external websites', () => {

    token = 'test.jwt.token';

    const externalUrl = 'https://example.com/api/data';

    http.get(externalUrl).subscribe();

    const request = httpMock.expectOne(externalUrl);

    expect(
      request.request.headers.has('Authorization')
    ).toBe(false);

    request.flush({});
  });

});
