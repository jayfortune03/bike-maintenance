export interface RidePoint {
  latitude: number;
  longitude: number;
  timestamp: number;
  accuracy?: number;
}

export interface RideMotorcycle {
  motorcycleId: string;
  motorcycleName: string;
  shared: boolean;
}

export interface RideTrack {
  startedAt: string;
  points: RidePoint[];
  distanceMeters: number;
  maxSpeedKmh: number;
}

export interface ActiveRide extends RideMotorcycle, RideTrack {}

export interface Ride extends ActiveRide {
  id: string;
  endedAt: string;
  odometerAddedKm: number;
  createdAt: string;
}

export const RIDE_FILTER = {
  maxAccuracyMeters: 35,
  minStepMeters: 12,
  maxSpeedKmh: 250,
} as const;

const EARTH_RADIUS_METERS = 6_371_000;
const toRadians = (degrees: number) => (degrees * Math.PI) / 180;

export function distanceBetweenMeters(a: RidePoint, b: RidePoint): number {
  const dLat = toRadians(b.latitude - a.latitude);
  const dLon = toRadians(b.longitude - a.longitude);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRadians(a.latitude)) * Math.cos(toRadians(b.latitude)) * Math.sin(dLon / 2) ** 2;
  return 2 * EARTH_RADIUS_METERS * Math.asin(Math.sqrt(h));
}

// GPS fixes jitter while stopped and occasionally jump; drop inaccurate, too-close, and impossible-speed fixes.
export function appendRidePoints<T extends RideTrack>(ride: T, incoming: readonly RidePoint[]): T {
  let { points, distanceMeters, maxSpeedKmh } = ride;
  let last = points.at(-1);
  const accepted: RidePoint[] = [];
  for (const point of [...incoming].sort((a, b) => a.timestamp - b.timestamp)) {
    if (point.accuracy !== undefined && point.accuracy > RIDE_FILTER.maxAccuracyMeters) continue;
    if (!last) {
      accepted.push(point);
      last = point;
      continue;
    }
    const seconds = (point.timestamp - last.timestamp) / 1000;
    if (seconds <= 0) continue;
    const step = distanceBetweenMeters(last, point);
    if (step < RIDE_FILTER.minStepMeters) continue;
    const speedKmh = (step / seconds) * 3.6;
    if (speedKmh > RIDE_FILTER.maxSpeedKmh) continue;
    accepted.push(point);
    distanceMeters += step;
    maxSpeedKmh = Math.max(maxSpeedKmh, speedKmh);
    last = point;
  }
  if (accepted.length === 0) return ride;
  points = [...points, ...accepted];
  return { ...ride, points, distanceMeters, maxSpeedKmh };
}

export function summarizeRide(ride: Pick<ActiveRide, 'startedAt' | 'distanceMeters' | 'maxSpeedKmh'>, endedAt: string) {
  const durationSeconds = Math.max(0, Math.round((new Date(endedAt).getTime() - new Date(ride.startedAt).getTime()) / 1000));
  const distanceKm = ride.distanceMeters / 1000;
  return {
    distanceKm,
    durationSeconds,
    averageSpeedKmh: durationSeconds > 0 ? distanceKm / (durationSeconds / 3600) : 0,
    maxSpeedKmh: ride.maxSpeedKmh,
  };
}

export function formatRideDuration(totalSeconds: number): string {
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  const pad = (value: number) => value.toString().padStart(2, '0');
  return hours > 0 ? `${hours}:${pad(minutes)}:${pad(seconds)}` : `${pad(minutes)}:${pad(seconds)}`;
}

export function formatRideDistance(distanceKm: number): string {
  return distanceKm.toLocaleString('id-ID', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}
