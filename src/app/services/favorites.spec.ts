
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it
} from 'vitest';

import { TestBed } from '@angular/core/testing';

import { Favorites } from './favorites';

describe('RentReality Favourites Service', () => {

  const storageKey = 'rentreality_favorites';

  beforeEach(() => {

    // Each test starts with empty browser storage
    localStorage.removeItem(storageKey);

    TestBed.configureTestingModule({
      providers: [Favorites]
    });

  });

  afterEach(() => {

    // Prevent test data affecting other tests
    localStorage.removeItem(storageKey);

  });

  // TEST 1 - Initial state
  it('should start with no saved properties', () => {

    const service = TestBed.inject(Favorites);

    expect(service).toBeTruthy();

    expect(service.savedIds()).toEqual([]);

    expect(service.count()).toBe(0);

    expect(service.isSaved('PROP0001')).toBe(false);
  });

  // TEST 2 - Add favourite
  it('should save a property and update localStorage', () => {

    const service = TestBed.inject(Favorites);

    service.toggle('PROP0001');

    expect(service.isSaved('PROP0001')).toBe(true);

    expect(service.savedIds()).toEqual(['PROP0001']);

    expect(service.count()).toBe(1);

    expect(
      JSON.parse(
        localStorage.getItem(storageKey) ?? '[]'
      )
    ).toEqual(['PROP0001']);
  });

  // TEST 3 - Remove favourite
  it('should remove an already saved property', () => {

    const service = TestBed.inject(Favorites);

    service.toggle('PROP0001');

    expect(service.isSaved('PROP0001')).toBe(true);

    service.toggle('PROP0001');

    expect(service.isSaved('PROP0001')).toBe(false);

    expect(service.count()).toBe(0);

    expect(service.savedIds()).toEqual([]);
  });

  // TEST 4 - Multiple favourites
  it('should save multiple different properties', () => {

    const service = TestBed.inject(Favorites);

    service.toggle('PROP0001');
    service.toggle('PROP0002');
    service.toggle('PROP0003');

    expect(service.count()).toBe(3);

    expect(service.savedIds()).toEqual([
      'PROP0001',
      'PROP0002',
      'PROP0003'
    ]);

    expect(service.isSaved('PROP0002')).toBe(true);
  });

  // TEST 5 - Remove only selected property
  it('should keep other favourites when one is removed', () => {

    const service = TestBed.inject(Favorites);

    service.toggle('PROP0001');
    service.toggle('PROP0002');
    service.toggle('PROP0003');

    service.toggle('PROP0002');

    expect(service.isSaved('PROP0002')).toBe(false);

    expect(service.isSaved('PROP0001')).toBe(true);

    expect(service.isSaved('PROP0003')).toBe(true);

    expect(service.count()).toBe(2);
  });

  // TEST 6 - Restore favourites from storage
  it('should restore previously saved favourites', () => {

    // Simulate data saved during an earlier visit
    localStorage.setItem(
      storageKey,
      JSON.stringify(['PROP0001', 'PROP0003'])
    );

    const service = TestBed.inject(Favorites);

    expect(service.savedIds()).toEqual([
      'PROP0001',
      'PROP0003'
    ]);

    expect(service.count()).toBe(2);

    expect(service.isSaved('PROP0003')).toBe(true);
  });

  // TEST 7 - Corrupted storage
  it('should handle invalid localStorage JSON safely', () => {

    localStorage.setItem(
      storageKey,
      'this is not valid JSON'
    );

    const service = TestBed.inject(Favorites);

    expect(service.savedIds()).toEqual([]);

    expect(service.count()).toBe(0);
  });

  // TEST 8 - Invalid stored data
  it('should ignore invalid favourite entries', () => {

    localStorage.setItem(
      storageKey,
      JSON.stringify([
        'PROP0001',
        123,
        null,
        'PROP0002',
        false
      ])
    );

    const service = TestBed.inject(Favorites);

    expect(service.savedIds()).toEqual([
      'PROP0001',
      'PROP0002'
    ]);

    expect(service.count()).toBe(2);
  });

});
