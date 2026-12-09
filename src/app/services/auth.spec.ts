
import {
  beforeEach,
  afterEach,
  describe,
  expect,
  it
} from 'vitest';

import { TestBed } from '@angular/core/testing';

import { provideHttpClient } from '@angular/common/http';

import {
  HttpTestingController,
  provideHttpClientTesting
} from '@angular/common/http/testing';

import { HttpErrorResponse } from '@angular/common/http';

import { Auth } from './auth';

describe('RentReality Authentication Service', () => {

  let service: Auth;
  let httpMock: HttpTestingController;

  const apiUrl =
    'http://127.0.0.1:5000/api/v1.0/auth';

  const storageKey = 'rentreality_access_token';

  const testCredentials = {
    email: 'test@example.com',
    password: 'SecurePassword123!'
  };

  const testLoginResponse = {
    message: 'Login successful',
    access_token: 'test.jwt.token',
    token_type: 'Bearer',
    user_id: 'USER0100'
  };

  beforeEach(() => {

    // Start every test without an existing login
    sessionStorage.removeItem(storageKey);

    TestBed.configureTestingModule({
      providers: [
        Auth,
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    });

    service = TestBed.inject(Auth);

    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
    sessionStorage.removeItem(storageKey);
  });

  // TEST 1 - Initial authentication state
  it('should start logged out', () => {

    expect(service).toBeTruthy();

    expect(service.isLoggedIn()).toBe(false);

    expect(service.getToken()).toBeNull();
  });

  // TEST 2 - Login request
  it('should send login credentials using POST', () => {

    let returnedUserId = '';

    service.login(testCredentials).subscribe(response => {
      returnedUserId = response.user_id;
    });

    const request = httpMock.expectOne(
      `${apiUrl}/login`
    );

    expect(request.request.method).toBe('POST');

    expect(request.request.body).toEqual(
      testCredentials
    );

    request.flush(testLoginResponse);

    expect(returnedUserId).toBe('USER0100');
  });

  // TEST 3 - Store JWT after successful login
  it('should store the JWT and update login status', () => {

    service.login(testCredentials).subscribe();

    const request = httpMock.expectOne(
      `${apiUrl}/login`
    );

    request.flush(testLoginResponse);

    expect(service.getToken()).toBe('test.jwt.token');

    expect(
      sessionStorage.getItem(storageKey)
    ).toBe('test.jwt.token');

    expect(service.isLoggedIn()).toBe(true);
  });

  // TEST 4 - User registration
  it('should register a new user using POST', () => {

    const userData = {
      username: 'TestUser',
      email: 'test@example.com',
      password: 'SecurePassword123!'
    };

    let message = '';

    service.register(userData).subscribe(response => {
      message = response.message;
    });

    const request = httpMock.expectOne(
      `${apiUrl}/register`
    );

    expect(request.request.method).toBe('POST');

    expect(request.request.body).toEqual(userData);

    request.flush(
      {
        message: 'User registered successfully',
        user_id: 'USER0100',
        username: 'TestUser',
        email: 'test@example.com'
      },
      {
        status: 201,
        statusText: 'Created'
      }
    );

    expect(message).toBe('User registered successfully');

    // Registration must not log in automatically
    expect(service.isLoggedIn()).toBe(false);
  });

  // TEST 5 - Duplicate registration
  it('should handle duplicate email registration', () => {

    let errorStatus = 0;

    service.register({
      username: 'TestUser',
      email: 'test@example.com',
      password: 'SecurePassword123!'
    }).subscribe({
      error: (error: HttpErrorResponse) => {
        errorStatus = error.status;
      }
    });

    const request = httpMock.expectOne(
      `${apiUrl}/register`
    );

    request.flush(
      {
        message: 'Email already registered'
      },
      {
        status: 409,
        statusText: 'Conflict'
      }
    );

    expect(errorStatus).toBe(409);
    expect(service.isLoggedIn()).toBe(false);
  });

  // TEST 6 - Incorrect login credentials
  it('should reject invalid login credentials', () => {

    let errorStatus = 0;

    service.login({
      email: 'wrong@example.com',
      password: 'IncorrectPassword123'
    }).subscribe({
      error: (error: HttpErrorResponse) => {
        errorStatus = error.status;
      }
    });

    const request = httpMock.expectOne(
      `${apiUrl}/login`
    );

    expect(request.request.method).toBe('POST');

    request.flush(
      {
        message: 'Invalid email or password'
      },
      {
        status: 401,
        statusText: 'Unauthorized'
      }
    );

    expect(errorStatus).toBe(401);

    expect(service.isLoggedIn()).toBe(false);

    expect(service.getToken()).toBeNull();
  });

  // TEST 7 - Retrieve user profile
  it('should retrieve a user profile using GET', () => {

    let username = '';

    service.getProfile().subscribe(profile => {
      username = profile.username;
    });

    const request = httpMock.expectOne(
      `${apiUrl}/me`
    );

    expect(request.request.method).toBe('GET');

    request.flush({
      user_id: 'USER0100',
      username: 'TestUser',
      email: 'test@example.com'
    });

    expect(username).toBe('TestUser');
  });

  // TEST 8 - Logout
  it('should remove the stored JWT on logout', () => {

    // Simulate successful login
    service.login(testCredentials).subscribe();

    const request = httpMock.expectOne(
      `${apiUrl}/login`
    );

    request.flush(testLoginResponse);

    expect(service.isLoggedIn()).toBe(true);

    // Perform logout
    service.logout();

    expect(service.isLoggedIn()).toBe(false);

    expect(service.getToken()).toBeNull();

    expect(
      sessionStorage.getItem(storageKey)
    ).toBeNull();
  });

});
