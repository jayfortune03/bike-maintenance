import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Button, HelperText, Text, useTheme } from 'react-native-paper';
import { accountApi } from '@/src/auth/runtime';
import { EmptyState } from '@/src/components/EmptyState';
import { RideStats } from '@/src/components/RideStats';
import { RouteMap } from '@/src/components/RouteMap';
import { Screen } from '@/src/components/Screen';
import { SectionTitle } from '@/src/components/SectionTitle';
import { useVehicleChoices, VehicleChoiceList } from '@/src/components/VehicleChoiceList';
import { summarizeRide } from '@/src/domain/ride';
import { useAppStore } from '@/src/store/app.store';
import { CARD_SHADOW, RADII, SPACING } from '@/src/theme/theme';

export default function PendingTripsScreen() {
  const router = useRouter();
  const theme = useTheme();
  const pendingTrips = useAppStore((state) => state.pendingTrips);
  const activeMotorcycleId = useAppStore((state) => state.activeMotorcycleId);
  const confirmTrip = useAppStore((state) => state.confirmTrip);
  const dismissTrip = useAppStore((state) => state.dismissTrip);
  const { choices, loadingShared } = useVehicleChoices();
  const [selectedId, setSelectedId] = useState(activeMotorcycleId);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const trip = pendingTrips[0];
  const selected = choices.find((choice) => choice.motorcycleId === selectedId) ?? choices[0];
  const muted = { color: theme.colors.onSurfaceVariant };

  const save = async () => {
    if (!trip || !selected || busy) return;
    setBusy(true);
    setError('');
    let addToOdometer = true;
    if (selected.shared) {
      try {
        await accountApi.recordRide(selected.motorcycleId, { distanceKm: Math.min(2000, Math.round(trip.distanceMeters / 1000)), startedAt: trip.startedAt, endedAt: trip.endedAt });
      } catch {
        addToOdometer = false;
        setError('Odometer kendaraan bersama belum diperbarui karena server tidak dapat dihubungi. Perjalanan tetap disimpan di perangkat.');
      }
    }
    confirmTrip(trip.id, { motorcycleId: selected.motorcycleId, motorcycleName: selected.motorcycleName, shared: selected.shared }, addToOdometer);
    setBusy(false);
  };

  if (!trip) return (
    <Screen>
      <Button icon="arrow-left" onPress={() => router.back()} contentStyle={styles.button} style={styles.back}>Kembali</Button>
      <View style={[styles.surface, CARD_SHADOW, { backgroundColor: theme.colors.surface, borderColor: theme.colors.outlineVariant }]}>
        <EmptyState icon="map-marker-check-outline" title="Semua perjalanan sudah dikonfirmasi" description="Perjalanan baru yang terdeteksi otomatis akan muncul di sini." />
      </View>
    </Screen>
  );

  const date = new Date(trip.startedAt);
  return (
    <Screen>
      <Button icon="arrow-left" onPress={() => router.back()} contentStyle={styles.button} style={styles.back}>Kembali</Button>
      <Text variant="labelMedium" style={muted}>{pendingTrips.length > 1 ? `1 dari ${pendingTrips.length} perjalanan` : 'Perjalanan terdeteksi'}</Text>
      <Text accessibilityRole="header" variant="headlineSmall">Pakai kendaraan apa?</Text>
      <Text variant="bodyMedium" style={muted}>
        {date.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long' })}, {date.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })} sampai {new Date(trip.endedAt).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}
      </Text>

      <RouteMap points={trip.points} style={styles.map} />
      <View style={[styles.surface, CARD_SHADOW, { backgroundColor: theme.colors.surface, borderColor: theme.colors.outlineVariant }]}>
        <RideStats summary={summarizeRide(trip, trip.endedAt)} />
      </View>

      <SectionTitle description="Jarak dibulatkan ke km dan ditambahkan ke odometer kendaraan ini.">Kendaraan</SectionTitle>
      <VehicleChoiceList choices={choices} selectedId={selected?.motorcycleId} onSelect={setSelectedId} loadingShared={loadingShared} label="Pilih kendaraan untuk perjalanan ini" />
      {error ? <HelperText type="error" visible accessibilityRole="alert">{error}</HelperText> : null}
      <Button mode="contained" icon="check" loading={busy} disabled={busy || !selected} onPress={() => { void save(); }} contentStyle={styles.bigButton} style={styles.primary}>Simpan ke {selected?.motorcycleName ?? 'kendaraan'}</Button>
      <Button disabled={busy} onPress={() => dismissTrip(trip.id)} contentStyle={styles.button}>Bukan saya yang menyetir</Button>
    </Screen>
  );
}

const styles = StyleSheet.create({
  back: { alignSelf: 'flex-start', marginLeft: -SPACING.sm, marginBottom: SPACING.md },
  button: { minHeight: SPACING.touch },
  bigButton: { minHeight: 56 },
  map: { height: 240, marginTop: SPACING.lg },
  surface: { borderWidth: 1, borderRadius: RADII.card, padding: SPACING.xl, marginTop: SPACING.lg },
  primary: { marginTop: SPACING.lg },
});
