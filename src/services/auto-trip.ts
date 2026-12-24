import { Platform } from 'react-native';
import * as Location from 'expo-location';
import * as TaskManager from 'expo-task-manager';
import type { AutoPoint, DetectedTrip } from '@/src/domain/auto-trip';
import { notifyDetectedTrip, requestNotificationPermission } from '@/src/services/notifications';
import { useAppStore } from '@/src/store/app.store';

const AUTO_TRIP_TASK = 'kilora-auto-trip';
export const autoTrackSupported = Platform.OS !== 'web';

const toAutoPoint = (location: Location.LocationObject): AutoPoint => ({
  latitude: location.coords.latitude,
  longitude: location.coords.longitude,
  timestamp: location.timestamp,
  accuracy: location.coords.accuracy ?? undefined,
  ...(location.coords.speed !== null && location.coords.speed >= 0 ? { speedKmh: location.coords.speed * 3.6 } : {}),
});

async function announce(trips: readonly DetectedTrip[]) {
  for (const trip of trips) await notifyDetectedTrip(trip.id, trip.distanceMeters / 1000).catch(() => undefined);
}

if (autoTrackSupported) {
  TaskManager.defineTask<{ locations: Location.LocationObject[] }>(AUTO_TRIP_TASK, async ({ data, error }) => {
    if (error || !data) return;
    await announce(useAppStore.getState().recordAutoTripPoints(data.locations.map(toAutoPoint)));
  });
}

export async function enableAutoTrack(): Promise<void> {
  if (!autoTrackSupported) throw new Error('Catat otomatis hanya tersedia di aplikasi Android atau iOS.');
  if (!(await Location.requestForegroundPermissionsAsync()).granted) throw new Error('Izin lokasi belum diberikan.');
  if (!(await Location.requestBackgroundPermissionsAsync()).granted) throw new Error('Pilih izin lokasi "Selalu" agar perjalanan bisa terdeteksi saat aplikasi tertutup.');
  await requestNotificationPermission().catch(() => false);
  if (await Location.hasStartedLocationUpdatesAsync(AUTO_TRIP_TASK)) return;
  await Location.startLocationUpdatesAsync(AUTO_TRIP_TASK, {
    accuracy: Location.Accuracy.High,
    distanceInterval: 25,
    timeInterval: 15_000,
    activityType: Location.ActivityType.AutomotiveNavigation,
    pausesUpdatesAutomatically: false,
    showsBackgroundLocationIndicator: false,
    foregroundService: {
      notificationTitle: 'Kilora: catat perjalanan otomatis',
      notificationBody: 'Perjalanan dengan kendaraan akan dicatat dan ditanyakan setelah selesai.',
      killServiceOnDestroy: false,
    },
  });
}

export async function disableAutoTrack(): Promise<void> {
  if (autoTrackSupported && await Location.hasStartedLocationUpdatesAsync(AUTO_TRIP_TASK)) {
    await Location.stopLocationUpdatesAsync(AUTO_TRIP_TASK);
  }
}

export async function resumeAutoTrack(): Promise<void> {
  if (!autoTrackSupported || !useAppStore.getState().preferences.autoTrack) return;
  const permission = await Location.getBackgroundPermissionsAsync();
  if (!permission.granted) {
    useAppStore.getState().setAutoTrack(false);
    return;
  }
  await enableAutoTrack();
  await announce(useAppStore.getState().recordAutoTripPoints([]));
}
