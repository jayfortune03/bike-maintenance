import { appendRidePoints, distanceBetweenMeters, type RidePoint, type RideTrack } from './ride';

export const AUTO_TRIP = {
  startSpeedKmh: 15,
  startFixes: 2,
  movingSpeedKmh: 5,
  stopAfterMs: 4 * 60_000,
  minDistanceMeters: 1000,
} as const;

export type AutoPoint = RidePoint & { speedKmh?: number };

export interface AutoTripState {
  last?: AutoPoint;
  candidate: RidePoint[];
  trip?: RideTrack & { lastMovingAt: number };
}

export interface DetectedTrip extends RideTrack {
  id: string;
  endedAt: string;
}

export const EMPTY_AUTO_TRIP: AutoTripState = { candidate: [] };

function speedOf(point: AutoPoint, previous?: AutoPoint): number {
  if (point.speedKmh !== undefined && point.speedKmh >= 0) return point.speedKmh;
  if (!previous || point.timestamp <= previous.timestamp) return 0;
  return (distanceBetweenMeters(previous, point) / ((point.timestamp - previous.timestamp) / 1000)) * 3.6;
}

function close(trip: NonNullable<AutoTripState['trip']>): Omit<DetectedTrip, 'id'> | undefined {
  if (trip.distanceMeters < AUTO_TRIP.minDistanceMeters) return undefined;
  const { lastMovingAt, ...track } = trip;
  return { ...track, endedAt: new Date(lastMovingAt).toISOString() };
}

// A trip starts after consecutive fixes above walking/cycling-in-traffic speed and ends after a long stationary gap.
export function advanceAutoTrip(state: AutoTripState, incoming: readonly AutoPoint[]) {
  let { last, candidate, trip } = state;
  const finished: Omit<DetectedTrip, 'id'>[] = [];
  for (const point of [...incoming].sort((a, b) => a.timestamp - b.timestamp)) {
    if (last && point.timestamp <= last.timestamp) continue;
    const speed = speedOf(point, last);
    last = point;
    if (trip && point.timestamp - trip.lastMovingAt > AUTO_TRIP.stopAfterMs) {
      const closed = close(trip);
      if (closed) finished.push(closed);
      trip = undefined;
    }
    if (trip) {
      trip = { ...appendRidePoints(trip, [point]), lastMovingAt: speed >= AUTO_TRIP.movingSpeedKmh ? point.timestamp : trip.lastMovingAt };
      continue;
    }
    if (speed < AUTO_TRIP.startSpeedKmh) {
      candidate = [];
      continue;
    }
    candidate = [...candidate, point];
    if (candidate.length >= AUTO_TRIP.startFixes) {
      const start: RideTrack = { startedAt: new Date(candidate[0]!.timestamp).toISOString(), points: [], distanceMeters: 0, maxSpeedKmh: 0 };
      trip = { ...appendRidePoints(start, candidate), lastMovingAt: point.timestamp };
      candidate = [];
    }
  }
  return { state: { last, candidate, trip } satisfies AutoTripState, finished };
}

export function expireAutoTrip(state: AutoTripState, now: number) {
  if (!state.trip || now - state.trip.lastMovingAt <= AUTO_TRIP.stopAfterMs) return { state, finished: undefined };
  return { state: { ...state, trip: undefined, candidate: [] }, finished: close(state.trip) };
}
