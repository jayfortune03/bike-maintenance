import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Button, Text, useTheme } from 'react-native-paper';
import { useRouter } from 'expo-router';
import { useShallow } from 'zustand/react/shallow';
import { EmptyState } from '@/src/components/EmptyState';
import { MaintenanceCard } from '@/src/components/MaintenanceCard';
import { MotorcyclePickerModal } from '@/src/components/MotorcyclePickerModal';
import { MotorcycleSelector } from '@/src/components/MotorcycleSelector';
import { OdometerDialog } from '@/src/components/OdometerDialog';
import { OilReminderControl } from '@/src/components/OilReminderControl';
import { Screen } from '@/src/components/Screen';
import { ScreenHeader } from '@/src/components/ScreenHeader';
import { SectionTitle } from '@/src/components/SectionTitle';
import { SportMotorcyclePreview } from '@/src/components/SportMotorcyclePreview';
import { buildMaintenanceCardModel } from '@/src/components/maintenance-card-model';
import { formatRideDistance, formatRideDuration, summarizeRide } from '@/src/domain/ride';
import { selectActiveMotorcycle, useAppStore } from '@/src/store/app.store';
import { Gauge } from '@/src/components/Gauge';
import { KiloraWordmark } from '@/src/components/KiloraWordmark';
import { CARD_SHADOW, RADII, SPACING, maintenanceStatusColors, panelColors } from '@/src/theme/theme';

export default function HomeScreen() {
  const router = useRouter();
  const theme = useTheme();
  const motorcycles = useAppStore((state) => state.motorcycles);
  const activeId = useAppStore((state) => state.activeMotorcycleId);
  const motorcycle = useAppStore(selectActiveMotorcycle);
  const rules = useAppStore(useShallow((state) => state.maintenanceRules.filter((rule) => rule.motorcycleId === state.activeMotorcycleId && rule.enabled)));
  const logs = useAppStore(useShallow((state) => state.maintenanceLogs.filter((log) => log.motorcycleId === state.activeMotorcycleId)));
  const setActive = useAppStore((state) => state.setActiveMotorcycle);
  const updateOdometer = useAppStore((state) => state.updateOdometer);
  const recentRides = useAppStore(useShallow((state) => state.rides.slice(-3).reverse()));
  const pendingTripCount = useAppStore((state) => state.pendingTrips.length);
  const [pickerVisible, setPickerVisible] = useState(false);
  const [odometerVisible, setOdometerVisible] = useState(false);
  const currentDate = new Date().toISOString();
  const attention = rules.filter((rule) => {
    const model = buildMaintenanceCardModel(rule, motorcycle?.currentOdometer ?? 0, currentDate);
    return model.tracking === 'tracked' && model.status !== 'good';
  });
  const untrackedCount = rules.filter((rule) => buildMaintenanceCardModel(rule, motorcycle?.currentOdometer ?? 0, currentDate).tracking === 'untracked').length;
  const oilRule = rules.find((rule) => rule.type === 'engine-oil');
  const otherAttention = attention.filter((rule) => rule.type !== 'engine-oil');
  const surface = [styles.surface, CARD_SHADOW, { backgroundColor: theme.colors.surface, borderColor: theme.colors.outlineVariant }];
  const muted = { color: theme.colors.onSurfaceVariant };

  if (!motorcycle) {
    return (
      <Screen>
        <KiloraWordmark tagline="Perawatan dan perjalanan motor serta mobil, dalam satu panel." />
        <View style={surface}>
          <EmptyState
            title="Tambahkan kendaraan pertama"
            description="Setelah itu, kamu bisa mencatat kilometer, jadwal servis, dan pengingat di satu tempat."
            action="Tambah kendaraan"
            onPress={() => router.push('/motorcycle/add')}
          />
        </View>
      </Screen>
    );
  }

  const health = attention.length > 0
    ? { icon: 'alert-circle' as const, title: `${attention.length} perawatan perlu dicek` }
    : untrackedCount > 0
      ? { icon: 'clipboard-text-clock' as const, title: `${untrackedCount} jadwal belum punya catatan awal` }
      : { icon: 'check-circle' as const, title: 'Semua jadwal masih aman' };
  const panel = panelColors(theme);
  const oilModel = oilRule ? buildMaintenanceCardModel(oilRule, motorcycle.currentOdometer, currentDate) : undefined;
  const oilDistance = oilModel?.tracking === 'tracked' ? oilModel.distance : undefined;
  const oilColor = oilModel?.tracking === 'tracked' ? maintenanceStatusColors(true)[oilModel.status] : panel.accent.primary;

  return (
    <Screen>
      <ScreenHeader icon="view-dashboard-outline" title="Ringkasan" description="Cek kondisi kendaraan sebelum berangkat." />
      <MotorcycleSelector motorcycle={motorcycle} onPress={() => setPickerVisible(true)} />
      {pendingTripCount > 0 ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${pendingTripCount} perjalanan menunggu konfirmasi kendaraan`}
          onPress={() => router.push('/ride/pending')}
          style={({ pressed }) => [styles.pendingBanner, { backgroundColor: theme.colors.primaryContainer, opacity: pressed ? 0.8 : 1 }]}
        >
          <MaterialCommunityIcons name="map-marker-question-outline" size={22} color={theme.colors.onPrimaryContainer} />
          <Text variant="titleSmall" style={[styles.copy, { color: theme.colors.onPrimaryContainer }]}>{pendingTripCount} perjalanan menunggu: pakai kendaraan apa?</Text>
          <MaterialCommunityIcons name="chevron-right" size={22} color={theme.colors.onPrimaryContainer} />
        </Pressable>
      ) : null}

      <View style={[styles.hero, { backgroundColor: panel.surface, borderColor: panel.border }]}>
        <View style={[styles.healthPill, { backgroundColor: panel.line }]}>
          <MaterialCommunityIcons name={health.icon} size={14} color={attention.length ? maintenanceStatusColors(true).due : maintenanceStatusColors(true).good} />
          <Text variant="labelSmall" numberOfLines={1} style={[styles.healthText, { color: panel.text }]}>{health.title}</Text>
        </View>
        <View style={styles.readout}>
          <View style={styles.copy}>
            <Text variant="labelMedium" style={[styles.eyebrow, { color: panel.muted }]}>Odometer</Text>
            <View style={styles.reading}>
              <Text variant="displaySmall" adjustsFontSizeToFit numberOfLines={1} style={[styles.odometerValue, { color: panel.text }]}>{motorcycle.currentOdometer.toLocaleString('id-ID')}</Text>
              <Text variant="titleLarge" style={{ color: panel.accent.primary }}>km</Text>
            </View>
          </View>
          {oilDistance ? (
            <Gauge
              size={112}
              fraction={1 - oilDistance.fraction}
              color={oilColor}
              trackColor={panel.line}
              tickColor={panel.muted}
              accessibilityLabel={oilDistance.overdue > 0 ? `Oli lewat ${oilDistance.overdue.toLocaleString('id-ID')} kilometer` : `Sisa jarak oli ${oilDistance.remaining.toLocaleString('id-ID')} kilometer`}
            >
              <Text variant="titleLarge" style={{ color: panel.text }}>{(oilDistance.overdue > 0 ? oilDistance.overdue : oilDistance.remaining).toLocaleString('id-ID')}</Text>
              <Text variant="labelSmall" style={{ color: panel.muted }}>{oilDistance.overdue > 0 ? 'km lewat' : 'km oli'}</Text>
            </Gauge>
          ) : null}
        </View>
        <View style={[styles.stats, { borderColor: panel.line }]}>
          {[
            { value: rules.length, label: 'Jadwal aktif' },
            { value: attention.length, label: 'Perlu dicek' },
            { value: logs.length, label: 'Aktivitas' },
          ].map((item, index) => (
            <View key={item.label} style={[styles.stat, index > 0 && { borderLeftWidth: 1, borderLeftColor: panel.line }]}>
              <Text variant="titleLarge" style={{ color: panel.text }}>{item.value}</Text>
              <Text variant="bodySmall" style={{ color: panel.muted }}>{item.label}</Text>
            </View>
          ))}
        </View>
        <Button icon="pencil-outline" mode="contained" buttonColor={panel.accent.primary} textColor={panel.accent.onPrimary} onPress={() => setOdometerVisible(true)} contentStyle={styles.button}>
          Update odometer
        </Button>
      </View>

      <SectionTitle description="Selesaikan atau atur pengingatnya dari sini.">Prioritas berikutnya</SectionTitle>
      {oilRule ? (
        <View style={styles.oilStack}>
          <MaintenanceCard rule={oilRule} currentOdometer={motorcycle.currentOdometer} onPress={() => router.push(`/maintenance/${oilRule.id}`)} />
          <View style={styles.buttonRow}>
            <Button icon="oil" mode="contained" onPress={() => router.push(`/maintenance/${oilRule.id}?action=log`)} contentStyle={styles.button} style={styles.rowButton}>Catat ganti oli</Button>
            <Button icon="tune-variant" mode="outlined" onPress={() => router.push(`/maintenance/edit?id=${oilRule.id}`)} contentStyle={styles.button} style={styles.rowButton}>Interval</Button>
          </View>
          <OilReminderControl ruleId={oilRule.id} />
        </View>
      ) : (
        <View style={surface}>
          <EmptyState icon="oil" title="Jadwal oli belum ada" description="Form berikut membuat jadwal perawatan custom, bukan jadwal oli bawaan." action="Tambah jadwal perawatan" onPress={() => router.push('/maintenance/custom')} />
        </View>
      )}

      {otherAttention.length > 0 ? (
        <>
          <SectionTitle action="Lihat semua" onAction={() => router.push('/(tabs)/maintenance')}>Perlu perhatian</SectionTitle>
          {otherAttention.slice(0, 3).map((rule) => <MaintenanceCard key={rule.id} rule={rule} currentOdometer={motorcycle.currentOdometer} onPress={() => router.push(`/maintenance/${rule.id}`)} />)}
        </>
      ) : null}

      <SectionTitle>Aksi cepat</SectionTitle>
      <View style={styles.quickActions}>
        {[
          { label: 'Odometer', icon: 'speedometer' as const, action: () => setOdometerVisible(true) },
          { label: 'Pengingat', icon: 'bell-outline' as const, action: () => router.push('/reminder/create') },
          { label: 'Perawatan', icon: 'wrench-outline' as const, action: () => router.push('/(tabs)/maintenance') },
        ].map((item) => (
          <Pressable key={item.label} accessibilityRole="button" accessibilityLabel={item.label} onPress={item.action} style={({ pressed }) => [surface, styles.quickAction, { opacity: pressed ? 0.72 : 1 }]}>
            <View style={[styles.actionIcon, { backgroundColor: theme.colors.surfaceVariant }]}><MaterialCommunityIcons name={item.icon} size={20} color={theme.colors.onSurface} /></View>
            <Text variant="labelLarge" style={styles.actionLabel}>{item.label}</Text>
          </Pressable>
        ))}
      </View>

      {recentRides.length > 0 ? (
        <>
          <SectionTitle>Ride terakhir</SectionTitle>
          <View style={[surface, styles.logList]}>
            {recentRides.map((ride, index) => {
              const summary = summarizeRide(ride, ride.endedAt);
              return (
                <Pressable key={ride.id} accessibilityRole="button" onPress={() => router.push({ pathname: '/ride/[id]', params: { id: ride.id } })} style={({ pressed }) => [styles.log, index > 0 && { borderTopWidth: 1, borderTopColor: theme.colors.outlineVariant }, { opacity: pressed ? 0.72 : 1 }]}>
                  <View style={[styles.logIcon, { backgroundColor: theme.colors.surfaceVariant }]}><MaterialCommunityIcons name="map-marker-path" size={16} color={theme.colors.primary} /></View>
                  <View style={styles.copy}>
                    <Text variant="titleSmall">{formatRideDistance(summary.distanceKm)} km · {ride.motorcycleName}</Text>
                    <Text variant="bodySmall" style={muted}>{new Date(ride.startedAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })} · {formatRideDuration(summary.durationSeconds)}</Text>
                  </View>
                  <MaterialCommunityIcons name="chevron-right" size={20} color={theme.colors.onSurfaceVariant} />
                </Pressable>
              );
            })}
          </View>
        </>
      ) : null}

      <SectionTitle>Aktivitas terakhir</SectionTitle>
      <View style={[surface, styles.logList]}>
        {logs.length > 0 ? logs.slice(-3).reverse().map((log, index) => (
          <View key={log.id} style={[styles.log, index > 0 && { borderTopWidth: 1, borderTopColor: theme.colors.outlineVariant }]}>
            <View style={[styles.logIcon, { backgroundColor: theme.colors.surfaceVariant }]}><MaterialCommunityIcons name="check" size={16} color={theme.colors.primary} /></View>
            <View style={styles.copy}>
              <Text variant="titleSmall">{log.title}</Text>
              <Text variant="bodySmall" style={muted}>{new Date(log.completedAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}</Text>
            </View>
            {log.odometer !== undefined ? <Text variant="labelMedium" style={muted}>{log.odometer.toLocaleString('id-ID')} km</Text> : null}
          </View>
        )) : <EmptyState icon="history" title="Belum ada aktivitas" description="Riwayat akan muncul setelah kamu mencatat perawatan pertama." />}
      </View>

      {motorcycle.type === 'sport' ? (
        <>
          <SectionTitle>Motor sport kamu</SectionTitle>
          <SportMotorcyclePreview color={motorcycle.themeColor} />
        </>
      ) : null}

      <MotorcyclePickerModal visible={pickerVisible} motorcycles={motorcycles} activeId={activeId} onSelect={setActive} onAdd={() => router.push('/motorcycle/add')} onDismiss={() => setPickerVisible(false)} />
      <OdometerDialog motorcycle={motorcycle} visible={odometerVisible} onDismiss={() => setOdometerVisible(false)} onSave={(value) => updateOdometer(motorcycle.id, value)} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  surface: { borderWidth: 1, borderRadius: RADII.card, padding: SPACING.lg },
  copy: { flex: 1, minWidth: 0 },
  hero: { marginTop: SPACING.md, borderWidth: 1, borderRadius: RADII.featured, padding: SPACING.xl, gap: SPACING.lg },
  readout: { flexDirection: 'row', alignItems: 'center', gap: SPACING.md },
  eyebrow: { letterSpacing: 0.4 },
  pendingBanner: { minHeight: SPACING.touch + SPACING.sm, flexDirection: 'row', alignItems: 'center', gap: SPACING.md, borderRadius: RADII.card, paddingHorizontal: SPACING.lg, paddingVertical: SPACING.md, marginTop: SPACING.md },
  healthPill: { alignSelf: 'flex-start', flexShrink: 1, flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: SPACING.md, paddingVertical: 6, borderRadius: RADII.pill },
  healthText: { flexShrink: 1, fontWeight: '600' },
  reading: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'baseline', gap: SPACING.sm },
  odometerValue: { flexShrink: 1 },
  stats: { flexDirection: 'row', borderTopWidth: 1, borderBottomWidth: 1, paddingVertical: SPACING.md },
  stat: { flex: 1, paddingHorizontal: SPACING.md, gap: 2 },
  oilStack: { gap: SPACING.md },
  buttonRow: { flexDirection: 'row', gap: SPACING.sm },
  rowButton: { flex: 1 },
  button: { minHeight: SPACING.touch },
  quickActions: { flexDirection: 'row', gap: SPACING.sm },
  quickAction: { flex: 1, minHeight: 88, alignItems: 'flex-start', justifyContent: 'space-between', gap: SPACING.md, padding: SPACING.md },
  actionIcon: { width: 36, height: 36, borderRadius: RADII.pill, alignItems: 'center', justifyContent: 'center' },
  actionLabel: { flexShrink: 1 },
  logList: { paddingVertical: SPACING.xs },
  log: { minHeight: 60, flexDirection: 'row', alignItems: 'center', gap: SPACING.md, paddingVertical: SPACING.md },
  logIcon: { width: 32, height: 32, borderRadius: RADII.pill, alignItems: 'center', justifyContent: 'center' },
});
