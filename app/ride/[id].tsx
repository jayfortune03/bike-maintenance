import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Button, Dialog, Portal, Text, useTheme } from 'react-native-paper';
import { RideStats } from '@/src/components/RideStats';
import { RouteMap } from '@/src/components/RouteMap';
import { Screen } from '@/src/components/Screen';
import { summarizeRide } from '@/src/domain/ride';
import { useAppStore } from '@/src/store/app.store';
import { CARD_SHADOW, RADII, SPACING } from '@/src/theme/theme';

export default function RideDetailScreen() {
  const { id, syncFailed } = useLocalSearchParams<{ id: string; syncFailed?: string }>();
  const router = useRouter();
  const theme = useTheme();
  const ride = useAppStore((state) => state.rides.find((item) => item.id === id));
  const deleteRide = useAppStore((state) => state.deleteRide);
  const [deleteVisible, setDeleteVisible] = useState(false);
  const muted = { color: theme.colors.onSurfaceVariant };

  if (!ride) return (
    <Screen>
      <Text variant="titleMedium">Ride tidak ditemukan.</Text>
      <Button onPress={() => router.back()}>Kembali</Button>
    </Screen>
  );

  const date = new Date(ride.startedAt);
  return (
    <Screen>
      <Button icon="arrow-left" onPress={() => router.back()} contentStyle={styles.button} style={styles.back}>Kembali</Button>
      <Text variant="labelMedium" style={[muted, styles.eyebrow]}>{date.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long' }).toUpperCase()}</Text>
      <Text accessibilityRole="header" variant="headlineSmall">Ride {ride.motorcycleName}</Text>
      <Text variant="bodyMedium" style={muted}>{date.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })} – {new Date(ride.endedAt).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}{ride.shared ? ' · Kendaraan bersama' : ''}</Text>

      <RouteMap points={ride.points} style={styles.map} />

      <View style={[styles.surface, CARD_SHADOW, { backgroundColor: theme.colors.surface, borderColor: theme.colors.outlineVariant }]}>
        <RideStats summary={summarizeRide(ride, ride.endedAt)} />
        {ride.odometerAddedKm > 0 ? (
          <View style={styles.odometer}>
            <MaterialCommunityIcons name="speedometer" size={18} color={theme.colors.primary} />
            <Text variant="bodyMedium">+{ride.odometerAddedKm.toLocaleString('id-ID')} km ditambahkan ke odometer{ride.shared ? ' kendaraan bersama' : ''}</Text>
          </View>
        ) : null}
        {syncFailed ? (
          <Text variant="bodyMedium" accessibilityRole="alert" style={{ color: theme.colors.error }}>Odometer kendaraan bersama belum diperbarui karena server tidak dapat dihubungi. Ride tetap tersimpan di perangkat ini.</Text>
        ) : null}
      </View>

      <Button textColor={theme.colors.error} icon="trash-can-outline" onPress={() => setDeleteVisible(true)} contentStyle={styles.button} style={styles.delete}>Hapus ride</Button>

      <Portal>
        <Dialog visible={deleteVisible} onDismiss={() => setDeleteVisible(false)} style={styles.dialog}>
          <Dialog.Title>Hapus ride?</Dialog.Title>
          <Dialog.Content><Text variant="bodyMedium">Rute ini dihapus dari riwayat. Odometer yang sudah ditambahkan tidak berubah.</Text></Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setDeleteVisible(false)} contentStyle={styles.button}>Batal</Button>
            <Button textColor={theme.colors.error} onPress={() => { deleteRide(ride.id); router.back(); }} contentStyle={styles.button}>Hapus</Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
    </Screen>
  );
}

const styles = StyleSheet.create({
  back: { alignSelf: 'flex-start', marginLeft: -SPACING.sm, marginBottom: SPACING.md },
  button: { minHeight: SPACING.touch },
  eyebrow: { letterSpacing: 1.2, marginBottom: SPACING.xs },
  map: { height: 300, marginTop: SPACING.xl },
  surface: { borderWidth: 1, borderRadius: RADII.card, padding: SPACING.xl, marginTop: SPACING.lg, gap: SPACING.lg },
  odometer: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm },
  delete: { alignSelf: 'flex-start', marginTop: SPACING.lg },
  dialog: { width: '90%', maxWidth: 480, alignSelf: 'center' },
});
