import { describe, expect, it } from 'vitest';
import { TIER_LIMITS, TRIAL_DAYS } from './billing.js';
import { WORKSPACE_TIERS } from './enums.js';

describe('billing constants', () => {
  it('defines limits for every workspace tier', () => {
    for (const tier of WORKSPACE_TIERS) {
      expect(TIER_LIMITS[tier]).toBeDefined();
    }
  });

  it('gives TRIAL the same limits as PRO', () => {
    expect(TIER_LIMITS.TRIAL).toEqual(TIER_LIMITS.PRO);
  });

  it('caps FREE below TRIAL/PRO on every dimension', () => {
    expect(TIER_LIMITS.FREE.maxSeats).toBeLessThan(TIER_LIMITS.PRO.maxSeats);
    expect(TIER_LIMITS.FREE.maxOrderPhotos).toBeLessThan(TIER_LIMITS.PRO.maxOrderPhotos);
    expect(TIER_LIMITS.FREE.maxPushSendsPerMonth).toBeLessThan(TIER_LIMITS.PRO.maxPushSendsPerMonth);
  });

  it('grants a 14-day trial', () => {
    expect(TRIAL_DAYS).toBe(14);
  });
});
