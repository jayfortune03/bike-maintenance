import { describe, expect, it } from 'vitest';
import { advanceAutoTrip, EMPTY_AUTO_TRIP, expireAutoTrip, type AutoPoint } from '../src/domain/auto-trip';

const start = Date.parse('2026-12-25T08:00:00Z');
const at = (northMeters: number, seconds: number, speedKmh?: number): AutoPoint => ({
  latitude: -6.2 + northMeters / 111_195, longitude: 106.8, timestamp: start + seconds * 1000, accuracy: 5, ...(speedKmh === undefined ? {} : { speedKmh }),
});

describe('automatic trip detection', () => {
  it('ignores walking pace and a single fast fix', () => {
    const walked = advanceAutoTrip(EMPTY_AUTO_TRIP, [at(0, 0, 4), at(20, 15, 5), at(40, 30, 20), at(45, 45, 3)]);
    expect(walked.state.trip).toBeUndefined();
    expect(walked.finished).toEqual([]);
  });

  it('starts after two fast fixes and finishes after a long stop', () => {
    const driving = Array.from({ length: 12 }, (_, index) => at(index * 200, index * 15, 48));
    const moving = advanceAutoTrip(EMPTY_AUTO_TRIP, driving);
    expect(moving.state.trip?.distanceMeters).toBeCloseTo(2200, -1);
    const stoppedLater = advanceAutoTrip(moving.state, [at(2200, 165 + 5 * 60, 0)]);
    expect(stoppedLater.finished).toHaveLength(1);
    expect(stoppedLater.finished[0]!.endedAt).toBe(new Date(start + 165_000).toISOString());
    expect(stoppedLater.state.trip).toBeUndefined();
  });

  it('expires a trip when no fixes arrive while parked, dropping trips under 1 km', () => {
    const shortDrive = advanceAutoTrip(EMPTY_AUTO_TRIP, [at(0, 0, 30), at(150, 15, 30), at(300, 30, 30)]);
    expect(expireAutoTrip(shortDrive.state, start + 60_000).state.trip).toBeDefined();
    const expired = expireAutoTrip(shortDrive.state, start + 30_000 + 5 * 60_000);
    expect(expired.state.trip).toBeUndefined();
    expect(expired.finished).toBeUndefined();
  });

  it('derives speed from positions when the device omits it', () => {
    const derived = advanceAutoTrip(EMPTY_AUTO_TRIP, [at(0, 0), at(200, 15), at(400, 30)]);
    expect(derived.state.trip).toBeDefined();
  });
});
