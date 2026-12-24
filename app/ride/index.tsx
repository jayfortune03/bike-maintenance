import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Button, Dialog, HelperText, Portal, Text, useTheme } from 'react-native-paper';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { accountApi } from '@/src/auth/runtime';
import { RideStats } from '@/src/components/RideStats';
import { RouteMap } from '@/src/components/RouteMap';
import { SectionTitle } from '@/src/components/SectionTitle';
import { useVehicleChoices, VehicleChoiceList } from '@/src/components/VehicleChoiceList';
import { formatRideDistance, summarizeRide } from '@/src/domain/ride';
import { isRideTrackingRunning, startRideTracking, stopRideTracking, type RideTrackingMode } from '@/src/services/ride-tracking';
import { useAppStore } from '@/src/store/app.store';
import { LAYOUT, RADII, SPACING } from '@/src/theme/theme';

export default function RideScreen() {
  const router = useRouter();
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const activeMotorcycleId = useAppStore((state) => state.activeMotorcycleId);
  const activeRide = useAppStore((state) => state.activeRide);
  const startRide = useAppStore((state) => state.startRide);
  const finishRide = useAppStore((state) => state.finishRide);
  const discardRide = useAppStore((state) => state.discardRide);
  const { choices, loadingShared } = useVehicleChoices();
  const [selectedId, setSelectedId] = useState(activeMotorcycleId);
  const [mode, setMode] = useState<RideTrackingMode>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [finishVisible, setFinishVisible] = useState(false);
  const [discardVisible, setDiscardVisible] = useState(false);
  const [now, setNow] = useState(() => new Date().toISOString());
  const muted = { color: theme.colors.onSurfaceVariant };

  const selected = choices.find((choice) => choice.motorcycleId === selectedId) ?? choices[0];

  useEffect(() => {
    if (!activeRide) return;
    const timer = setInterval(() => setNow(new Date().toISOString()), 1000);
    return () => clearInterval(timer);
  }, [activeRide]);

  useEffect(() => {
    if (!activeRide || mode) return;
    void (async () => {
      try {
        if (!(await isRideTrackingRunning())) setMode(await startRideTracking());
        else setMode('background');
      } catch (cause) {
        setError(cause instanceof Error ? cause.message : 'Rekaman ride tidak dapat dilanjutkan.');
      }
    })();
  }, [activeRide, mode]);

  const start = async () => {
    if (!selected || busy) return;
    setBusy(true);
    setError('');
    try {
      const nextMode = await startRideTracking();
      startRide({ motorcycleId: selected.motorcycleId, motorcycleName: selected.motorcycleName, shared: selected.shared });
      setMode(nextMode);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Ride belum dapat dimulai.');
    } finally {
      setBusy(false);
    }
  };

  const finish = async (addToOdometer: boolean) => {
    if (!activeRide || busy) return;
    setBusy(true);
    setError('');
    try {
      await stopRideTracking();
    } catch {
      setError('Rekaman GPS belum dapat dihentikan. Coba lagi.');
      setBusy(false);
      return;
    }
    const ride = activeRide;
    let odometerUpdated = addToOdometer;
    if (ride.shared && addToOdometer) {
      try {
        await accountApi.recordRide(ride.motorcycleId, { distanceKm: Math.min(2000, Math.round(ride.distanceMeters / 1000)), startedAt: ride.startedAt, endedAt: new Date().toISOString() });
      } catch {
        odometerUpdated = false;
      }
    }
    const rideId = finishRide(odometerUpdated);
    setFinishVisible(false);
    setBusy(false);
    if (rideId) router.replace({ pathname: '/ride/[id]', params: { id: rideId, ...(odometerUpdated === addToOdometer ? {} : { syncFailed: '1' }) } });
  };

  const discard = async () => {
    setBusy(true);
    try {
      await stopRideTracking();
      discardRide();
      setDiscardVisible(false);
      setMode(undefined);
    } catch {
      setError('Rekaman GPS belum dapat dihentikan. Coba lagi.');
    } finally {
      setBusy(false);
    }
  };

  if (activeRide) {
    const summary = summarizeRide(activeRide, now);
    const roundedKm = Math.round(activeRide.distanceMeters / 1000);
    return (
      <SafeAreaView edges={['top', 'left', 'right']} style={[styles.fill, { backgroundColor: theme.colors.background }]}>
        <View style={styles.liveHeader}>
          <Button icon="chevron-down" onPress={() => router.back()} contentStyle={styles.button}>Tutup</Button>
          <View style={[styles.livePill, { backgroundColor: theme.colors.inverseSurface }]}>
            <View style={[styles.liveDot, { backgroundColor: theme.colors.error }]} />
            <Text variant="labelMedium" style={{ color: theme.colors.inverseOnSurface }}>{activeRide.motorcycleName}</Text>
          </View>
        </View>
        <RouteMap live points={activeRide.points} style={[styles.liveMap, { height: Math.max(240, height * 0.42) }]} />
        <ScrollView contentContainerStyle={[styles.livePanel, { paddingBottom: Math.max(insets.bottom, SPACING.xl) }]}>
          <RideStats summary={summary} />
          {mode === 'foreground' ? <HelperText type="info" visible>Izin lokasi latar belakang belum diberikan, jadi biarkan aplikasi tetap terbuka selama ride.</HelperText> : null}
          {error ? <HelperText type="error" visible accessibilityRole="alert">{error}</HelperText> : null}
          <Button mode="contained" icon="flag-checkered" disabled={busy} onPress={() => setFinishVisible(true)} contentStyle={styles.bigButton}>Selesai</Button>
          <Button textColor={theme.colors.error} disabled={busy} onPress={() => setDiscardVisible(true)} contentStyle={styles.button}>Buang ride</Button>
        </ScrollView>

        <Portal>
          <Dialog visible={finishVisible} onDismiss={() => { if (!busy) setFinishVisible(false); }} style={styles.dialog}>
            <Dialog.Title>Selesaikan ride?</Dialog.Title>
            <Dialog.Content>
              <Text variant="bodyMedium">
                {activeRide.shared
                  ? `${formatRideDistance(summary.distanceKm)} km tercatat. Tambahkan ${roundedKm.toLocaleString('id-ID')} km ke odometer kendaraan bersama ${activeRide.motorcycleName}? Semua anggota akan melihat perubahannya.`
                  : `${formatRideDistance(summary.distanceKm)} km tercatat. Tambahkan ${roundedKm.toLocaleString('id-ID')} km ke odometer ${activeRide.motorcycleName}?`}
              </Text>
            </Dialog.Content>
            <Dialog.Actions style={styles.dialogActions}>
              <Button disabled={busy} onPress={() => { void finish(false); }} contentStyle={styles.button}>Simpan saja</Button>
              <Button mode="contained" loading={busy} disabled={busy} onPress={() => { void finish(true); }} contentStyle={styles.button}>Simpan & tambah</Button>
            </Dialog.Actions>
          </Dialog>
          <Dialog visible={discardVisible} onDismiss={() => { if (!busy) setDiscardVisible(false); }} style={styles.dialog}>
            <Dialog.Title>Buang ride ini?</Dialog.Title>
            <Dialog.Content><Text variant="bodyMedium">Rute dan jarak yang sudah terekam akan dihapus.</Text></Dialog.Content>
            <Dialog.Actions>
              <Button disabled={busy} onPress={() => setDiscardVisible(false)} contentStyle={styles.button}>Batal</Button>
              <Button textColor={theme.colors.error} loading={busy} disabled={busy} onPress={() => { void discard(); }} contentStyle={styles.button}>Buang</Button>
            </Dialog.Actions>
          </Dialog>
        </Portal>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={[styles.fill, { backgroundColor: theme.colors.background }]}>
      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: Math.max(insets.bottom, SPACING.xl) }]}>
        <Button icon="arrow-left" onPress={() => router.back()} contentStyle={styles.button} style={styles.back}>Kembali</Button>
        <Text accessibilityRole="header" variant="headlineSmall">Mulai ride</Text>
        <Text variant="bodyMedium" style={[muted, styles.lead]}>Rute dan jarak direkam otomatis lewat GPS, lalu bisa langsung ditambahkan ke odometer.</Text>

        <SectionTitle description="Kendaraan lokal dan kendaraan bersama dari akun kamu.">Pakai kendaraan</SectionTitle>
        <VehicleChoiceList choices={choices} selectedId={selected?.motorcycleId} onSelect={setSelectedId} loadingShared={loadingShared} label="Pilih kendaraan untuk ride" />

        <View style={[styles.note, { backgroundColor: theme.colors.surfaceVariant }]}>
          <MaterialCommunityIcons name="map-marker-radius-outline" size={20} color={theme.colors.onSurface} />
          <Text variant="bodySmall" style={styles.copy}>Izinkan lokasi "Selalu" agar ride tetap terekam saat layar mati. Tanpa itu, biarkan aplikasi terbuka selama ride.</Text>
        </View>
        {error ? <HelperText type="error" visible accessibilityRole="alert">{error}</HelperText> : null}
        <Button mode="contained" icon="play" loading={busy} disabled={busy || !selected} onPress={() => { void start(); }} contentStyle={styles.bigButton} style={styles.startButton}>Mulai ride</Button>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  content: { width: '100%', maxWidth: LAYOUT.contentMaxWidth, alignSelf: 'center', paddingHorizontal: LAYOUT.compactGutter, paddingTop: SPACING.md },
  back: { alignSelf: 'flex-start', marginLeft: -SPACING.sm, marginBottom: SPACING.md },
  lead: { marginTop: SPACING.xs },
  button: { minHeight: SPACING.touch },
  bigButton: { minHeight: 56 },
  copy: { flex: 1, minWidth: 0 },
  note: { flexDirection: 'row', alignItems: 'flex-start', gap: SPACING.md, borderRadius: RADII.card, padding: SPACING.lg, marginTop: SPACING.xl },
  startButton: { marginTop: SPACING.lg },
  liveHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: SPACING.md, paddingVertical: SPACING.xs },
  livePill: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm, paddingHorizontal: SPACING.md, paddingVertical: 6, borderRadius: RADII.pill, marginRight: SPACING.sm },
  liveDot: { width: 8, height: 8, borderRadius: 4 },
  liveMap: { marginHorizontal: SPACING.md },
  livePanel: { padding: LAYOUT.compactGutter, gap: SPACING.md, width: '100%', maxWidth: 640, alignSelf: 'center' },
  dialog: { width: '90%', maxWidth: 480, alignSelf: 'center' },
  dialogActions: { flexWrap: 'wrap' },
});
