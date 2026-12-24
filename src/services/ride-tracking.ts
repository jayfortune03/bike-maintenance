import { Platform } from 'react-native';
import * as Location from 'expo-location';
import * as TaskManager from 'expo-task-manager';
import type { RidePoint } from '@/src/domain/ride';
import { useAppStore } from '@/src/store/app.store';

const RIDE_LOCATION_TASK = 'motor-care-ride-location';
const supportsBackgroundTracking = Platform.OS !== 'web';
const UPDATE_OPTIONS = { accuracy: Location.Accuracy.BestForNavigation, distanceInterval: 10, timeInterval: 3000 } as const;
let foregroundSubscription: Location.LocationSubscription | undefined;

export type RideTrackingMode = 'background' | 'foreground';

const toRidePoint = (location: Location.LocationObject): RidePoint => ({
  latitude: location.coords.latitude,
  longitude: location.coords.longitude,
  timestamp: location.timestamp,
  accuracy: location.coords.accuracy ?? undefined,
});

if (supportsBackgroundTracking) {
  TaskManager.defineTask<{ locations: Location.LocationObject[] }>(RIDE_LOCATION_TASK, async ({ data, error }) => {
    if (error || !data) return;
    useAppStore.getState().recordRidePoints(data.locations.map(toRidePoint));
  });
}

export async function startRideTracking(): Promise<RideTrackingMode> {
  const foreground = await Location.requestForegroundPermissionsAsync();
  if (!foreground.granted) throw new Error('Izin lokasi belum diberikan. Aktifkan izin lokasi untuk merekam ride.');

  if (supportsBackgroundTracking && (await Location.requestBackgroundPermissionsAsync()).granted) {
    if (!(await Location.hasStartedLocationUpdatesAsync(RIDE_LOCATION_TASK))) {
      await Location.startLocationUpdatesAsync(RIDE_LOCATION_TASK, {
        ...UPDATE_OPTIONS,
        activityType: Location.ActivityType.AutomotiveNavigation,
        pausesUpdatesAutomatically: false,
        showsBackgroundLocationIndicator: true,
        foregroundService: {
          notificationTitle: 'Kilora merekam perjalanan',
          notificationBody: 'Jarak tempuh dihitung dari GPS.',
          killServiceOnDestroy: false,
        },
      });
    }
    return 'background';
  }

  foregroundSubscription?.remove();
  foregroundSubscription = await Location.watchPositionAsync(UPDATE_OPTIONS, (location) => {
    useAppStore.getState().recordRidePoints([toRidePoint(location)]);
  });
  return 'foreground';
}

export async function stopRideTracking(): Promise<void> {
  foregroundSubscription?.remove();
  foregroundSubscription = undefined;
  if (supportsBackgroundTracking && await Location.hasStartedLocationUpdatesAsync(RIDE_LOCATION_TASK)) {
    await Location.stopLocationUpdatesAsync(RIDE_LOCATION_TASK);
  }
}

export async function isRideTrackingRunning(): Promise<boolean> {
  if (foregroundSubscription) return true;
  return supportsBackgroundTracking && Location.hasStartedLocationUpdatesAsync(RIDE_LOCATION_TASK);
}
