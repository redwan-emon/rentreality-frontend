
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it
} from 'vitest';

import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { App } from './app';
import { Toast } from './services/toast';

describe('RentReality App Component', () => {

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [
        provideRouter([])
      ]
    }).compileComponents();
  });

  afterEach(() => {
    TestBed.inject(Toast).dismiss();
  });

  // TEST 1 - Application creation
  it('should create the application successfully', () => {

    const fixture = TestBed.createComponent(App);

    expect(fixture.componentInstance).toBeTruthy();
  });

  // TEST 2 - Angular routing
  it('should render the Angular router outlet', () => {

    const fixture = TestBed.createComponent(App);

    fixture.detectChanges();

    const compiled =
      fixture.nativeElement as HTMLElement;

    const routerOutlet =
      compiled.querySelector('router-outlet');

    expect(routerOutlet).not.toBeNull();
  });

  // TEST 3 - Global toast notifications
  it('should display a success notification', () => {

    const fixture = TestBed.createComponent(App);

    fixture.detectChanges();

    const toast = TestBed.inject(Toast);

    toast.show('Property created successfully!');

    fixture.detectChanges();

    const compiled =
      fixture.nativeElement as HTMLElement;

    const notification =
      compiled.querySelector('.rr-toast-message');

    expect(notification?.textContent)
      .toContain('Property created successfully!');
  });

});
