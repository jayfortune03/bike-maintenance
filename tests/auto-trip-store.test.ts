import { beforeEach, expect, it, vi } from 'vitest';
import { useAppStore } from '../src/store/app.store';
import { EMPTY_AUTO_TRIP, type AutoPoint } from '../src/domain/auto-trip';
import type { Motorcycle } from '../src/domain/types';

vi.mock('../src/storage/adapter', () => ({ mmkvStorage: { getItem: () => null, setItem: vi.fn(), removeItem: vi.fn() } }));
vi.mock('../src/services/reminder-coordinator', () => ({ deleteRemindersWithIntegrations: vi.fn(), updateReminderWithIntegrations: vi.fn() }));
vi.mock('../src/services/motorcycle-photo', () => ({ removeMotorcyclePhoto: vi.fn(), persistMotorcyclePhoto: vi.fn() }));
vi.mock('../src/services/oil-reminder-notifications', () => ({ cancelOilReminder: vi.fn(), cancelOilReminders: vi.fn() }));

const start = Date.parse('2026-12-25T08:00:00Z');
const car = { id: 'car', nickname: 'Avanza', type: 'car', currentOdometer: 50_000 } as Motorcycle;
const drive = Array.from({ length: 16 }, (_, index): AutoPoint => ({ latitude: -6.2 + (index * 200) / 111_195, longitude: 106.8, timestamp: start + index * 15_000, accuracy: 5, speedKmh: 48 }));
const lastFix = start + 15 * 15_000;

beforeEach(() => {
  useAppStore.setState({
    motorcycles: [car], odometerLogs: [], rides: [], activeRide: undefined, autoTrip: EMPTY_AUTO_TRIP, pendingTrips: [],
    preferences: { themeMode: 'dark', useMotorcycleAccent: false, autoTrack: true, oilReminders: {} },
  });
});

it('queues a detected trip and adds its distance to the chosen vehicle on confirmation', () => {
  expect(useAppStore.getState().recordAutoTripPoints(drive, lastFix)).toEqual([]);
  const detected = useAppStore.getState().recordAutoTripPoints([], lastFix + 5 * 60_000);
  expect(detected).toHaveLength(1);
  expect(useAppStore.getState().pendingTrips).toHaveLength(1);

  useAppStore.getState().confirmTrip(detected[0]!.id, { motorcycleId: 'car', motorcycleName: 'Avanza', shared: false }, true);
  const state = useAppStore.getState();
  expect(state.pendingTrips).toEqual([]);
  expect(state.rides).toHaveLength(1);
  expect(state.rides[0]!.odometerAddedKm).toBe(3);
  expect(state.motorcycles[0]!.currentOdometer).toBe(50_003);
});

it('ignores fixes while auto-track is off or a manual ride is recording', () => {
  useAppStore.setState({ preferences: { ...useAppStore.getState().preferences, autoTrack: false } });
  useAppStore.getState().recordAutoTripPoints(drive, lastFix);
  expect(useAppStore.getState().autoTrip).toBe(EMPTY_AUTO_TRIP);

  useAppStore.setState({ preferences: { ...useAppStore.getState().preferences, autoTrack: true } });
  useAppStore.getState().startRide({ motorcycleId: 'car', motorcycleName: 'Avanza', shared: false });
  useAppStore.getState().recordAutoTripPoints(drive, lastFix);
  expect(useAppStore.getState().autoTrip.trip).toBeUndefined();
});

it('dismisses a trip without touching the odometer', () => {
  useAppStore.getState().recordAutoTripPoints(drive, lastFix);
  const [trip] = useAppStore.getState().recordAutoTripPoints([], lastFix + 5 * 60_000);
  useAppStore.getState().dismissTrip(trip!.id);
  expect(useAppStore.getState().pendingTrips).toEqual([]);
  expect(useAppStore.getState().motorcycles[0]!.currentOdometer).toBe(50_000);
});
