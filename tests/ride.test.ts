import { describe, expect, it } from 'vitest';
import { appendRidePoints, distanceBetweenMeters, formatRideDuration, summarizeRide, type ActiveRide } from '../src/domain/ride';

const start = Date.parse('2026-12-23T08:00:00Z');
const emptyRide: ActiveRide = { motorcycleId: 'm', motorcycleName: 'Si Merah', shared: false, startedAt: new Date(start).toISOString(), points: [], distanceMeters: 0, maxSpeedKmh: 0 };
const point = (northMeters: number, seconds: number, accuracy = 5) => ({ latitude: -6.2 + northMeters / 111_195, longitude: 106.8, timestamp: start + seconds * 1000, accuracy });

describe('ride tracking', () => {
  it('measures roughly 111 km per degree of latitude', () => {
    expect(distanceBetweenMeters(point(0, 0), point(1000, 60))).toBeCloseTo(1000, 0);
  });

  it('accumulates distance and max speed from ordered fixes', () => {
    const ride = appendRidePoints(emptyRide, [point(0, 0), point(100, 10), point(300, 20)]);
    expect(ride.points).toHaveLength(3);
    expect(ride.distanceMeters).toBeCloseTo(300, 0);
    expect(ride.maxSpeedKmh).toBeCloseTo(72, 0);
  });

  it('ignores inaccurate, stationary jitter, and impossible jumps', () => {
    const ride = appendRidePoints(emptyRide, [point(0, 0), point(3, 5), point(50, 6, 80), point(5000, 7), point(100, 10)]);
    expect(ride.points.map((item) => item.timestamp)).toEqual([start, start + 10_000]);
    expect(ride.distanceMeters).toBeCloseTo(100, 0);
  });

  it('continues from the last accepted point across batches', () => {
    const first = appendRidePoints(emptyRide, [point(0, 0), point(100, 10)]);
    const second = appendRidePoints(first, [point(250, 20)]);
    expect(second.distanceMeters).toBeCloseTo(250, 0);
  });

  it('summarizes average speed and formats duration', () => {
    const summary = summarizeRide({ ...emptyRide, distanceMeters: 30_000, maxSpeedKmh: 80 }, new Date(start + 45 * 60_000).toISOString());
    expect(summary.averageSpeedKmh).toBeCloseTo(40);
    expect(formatRideDuration(summary.durationSeconds)).toBe('45:00');
    expect(formatRideDuration(3725)).toBe('1:02:05');
  });
});
