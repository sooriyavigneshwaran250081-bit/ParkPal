import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateSampleFare, estimateTravelMinutes, getFareTierLabel } from './fareCalculator';
import { searchBusRoutes } from './routeSearch';
import {
  addSavedRouteToList,
  computeTravelStats,
  createInitialPersistedState,
  isRouteAlreadySaved,
  recordRecentSearch,
  removeSavedRouteFromList,
} from './storage';
import {
  validateLoginInputs,
  validateProfileInputs,
  validateRouteSearchInputs,
} from './validation';

test('calculateSampleFare matches exact distance fare bands', () => {
  assert.equal(calculateSampleFare(3), 10);
  assert.equal(calculateSampleFare(5), 10);
  assert.equal(calculateSampleFare(8), 15);
  assert.equal(calculateSampleFare(10), 15);
  assert.equal(calculateSampleFare(12), 20);
  assert.equal(calculateSampleFare(16), 25);
  assert.equal(calculateSampleFare(20), 25);
  assert.equal(calculateSampleFare(24), 35);
  assert.equal(calculateSampleFare(28), 40);
  assert.equal(getFareTierLabel(24), 'Above 20 km');
  assert.ok(estimateTravelMinutes(16) >= 10);
});

test('searchBusRoutes returns matching sample routes and handles reverse & unavailable searches', () => {
  const route21Matches = searchBusRoutes('Central Bus Stand', 'City Railway Station');
  assert.ok(route21Matches.some((r) => r.routeNumber === 'Route 21' && r.estimatedFare === 15));

  const route45Matches = searchBusRoutes('Central Bus Stand', 'Tech Park');
  assert.ok(route45Matches.some((r) => r.routeNumber === 'Route 45' && r.estimatedFare === 25));

  const airportMatches = searchBusRoutes('City Railway Station', 'Airport');
  assert.ok(airportMatches.some((r) => r.routeNumber === 'Route 72' && r.estimatedFare === 35));

  // Reverse direction works when swapping locations
  const reverseMatches = searchBusRoutes('Tech Park', 'Central Bus Stand');
  assert.ok(reverseMatches.some((r) => r.routeNumber === 'Route 45' && r.isReverseDirection));
  assert.equal(reverseMatches[0].matchedStart, 'Tech Park');
  assert.equal(reverseMatches[0].matchedDestination, 'Central Bus Stand');

  // Unknown location yields empty array
  const missingMatches = searchBusRoutes('Unknown Place', 'Airport');
  assert.equal(missingMatches.length, 0);
});

test('saved routes prevent duplicates and update counts cleanly', () => {
  const results = searchBusRoutes('Central Bus Stand', 'Tech Park');
  const route45 = results.find((r) => r.routeNumber === 'Route 45');
  assert.ok(route45);

  const firstSave = addSavedRouteToList([], route45, '2026-12-03T10:00:00.000Z');
  assert.equal(firstSave.added, true);
  assert.equal(firstSave.nextSavedRoutes.length, 1);
  assert.equal(isRouteAlreadySaved(firstSave.nextSavedRoutes, route45), true);

  // Duplicate attempt should not add a second entry
  const duplicateSave = addSavedRouteToList(firstSave.nextSavedRoutes, route45, '2026-12-03T10:01:00.000Z');
  assert.equal(duplicateSave.added, false);
  assert.equal(duplicateSave.nextSavedRoutes.length, 1);

  const afterRemove = removeSavedRouteFromList(
    duplicateSave.nextSavedRoutes,
    firstSave.nextSavedRoutes[0].id
  );
  assert.equal(afterRemove.length, 0);
});

test('recent searches and travel stats update accurately', () => {
  const results = searchBusRoutes('Central Bus Stand', 'City Railway Station');
  const top = results[0] ?? null;

  const recent1 = recordRecentSearch([], 'Central Bus Stand', 'City Railway Station', top);
  assert.equal(recent1.length, 1);
  assert.equal(recent1[0].routeNumber, 'Route 21');

  const recent2 = recordRecentSearch(recent1, 'Central Bus Stand', 'City Railway Station', top);
  assert.equal(recent2.length, 1);

  const state = createInitialPersistedState();
  state.recentSearches = recent2;
  state.totalSearches = 2;
  const stats = computeTravelStats(state);
  assert.deepEqual(stats, {
    totalSearches: 2,
    savedRoutesCount: 0,
    recentJourneysCount: 1,
  });
});

test('login, profile, and search input validations catch invalid inputs', () => {
  const emptyLogin = validateLoginInputs('', '');
  assert.equal(emptyLogin.valid, false);
  assert.ok(emptyLogin.emailError);
  assert.ok(emptyLogin.passwordError);

  const badEmail = validateLoginInputs('not-an-email', 'secret');
  assert.equal(badEmail.valid, false);
  assert.ok(badEmail.emailError);

  const goodLogin = validateLoginInputs('alex@parkpal.app', 'pass123');
  assert.equal(goodLogin.valid, true);

  const badProfile = validateProfileInputs({ fullName: '', email: 'bad', phone: '12' });
  assert.equal(badProfile.valid, false);
  assert.ok(badProfile.fullNameError);
  assert.ok(badProfile.emailError);
  assert.ok(badProfile.phoneError);

  const sameLocSearch = validateRouteSearchInputs('Airport', 'airport');
  assert.equal(sameLocSearch.valid, false);
});
