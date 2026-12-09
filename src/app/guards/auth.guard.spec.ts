
import {
  beforeEach,
  describe,
  expect,
  it
} from 'vitest';

import { TestBed } from '@angular/core/testing';

import {
  ActivatedRouteSnapshot,
  Router,
  RouterStateSnapshot,
  UrlTree,
  provideRouter
} from '@angular/router';

import { Auth } from '../services/auth';
import { authGuard } from './auth.guard';

describe('RentReality Authentication Route Guard', () => {

  let router: Router;
  let loggedIn: boolean;

  beforeEach(() => {

    loggedIn = false;

    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),

        {
          provide: Auth,
          useValue: {
            isLoggedIn: () => loggedIn
          }
        }
      ]
    });

    router = TestBed.inject(Router);
  });

  function checkGuard(url: string) {

    const route = {} as ActivatedRouteSnapshot;

    const state = {
      url
    } as RouterStateSnapshot;

    return TestBed.runInInjectionContext(
      () => authGuard(route, state)
    );
  }

  // TEST 1
  it('should allow authenticated users to create properties', () => {

    loggedIn = true;

    const result = checkGuard('/properties/new');

    expect(result).toBe(true);
  });

  // TEST 2
  it('should redirect unauthenticated users to login', () => {

    loggedIn = false;

    const result = checkGuard('/properties/new');

    expect(result instanceof UrlTree).toBe(true);

    const redirect = result as UrlTree;

    expect(
      router.serializeUrl(redirect)
    ).toContain('/login');
  });

  // TEST 3
  it('should preserve the requested page after redirect', () => {

    loggedIn = false;

    const result = checkGuard('/properties/new');

    const redirect = result as UrlTree;

    expect(
      redirect.queryParams['returnUrl']
    ).toBe('/properties/new');
  });

  // TEST 4
  it('should protect property editing routes', () => {

    loggedIn = false;

    const requestedUrl =
      '/properties/PROP0100/edit';

    const result = checkGuard(requestedUrl);

    expect(result instanceof UrlTree).toBe(true);

    const redirect = result as UrlTree;

    expect(
      redirect.queryParams['returnUrl']
    ).toBe(requestedUrl);

    // Once authenticated, the same route is allowed
    loggedIn = true;

    expect(checkGuard(requestedUrl)).toBe(true);
  });

});
