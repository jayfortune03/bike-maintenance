import { StyleSheet, View } from 'react-native';
import { Text, useTheme } from 'react-native-paper';
import { formatRideDistance, formatRideDuration, type summarizeRide } from '@/src/domain/ride';
import { SPACING } from '@/src/theme/theme';

type RideSummary = ReturnType<typeof summarizeRide>;

export function RideStats({ summary }: { readonly summary: RideSummary }) {
  const theme = useTheme();
  const muted = { color: theme.colors.onSurfaceVariant };
  const items = [
    { label: 'Durasi', value: formatRideDuration(summary.durationSeconds), unit: '' },
    { label: 'Rata-rata', value: Math.round(summary.averageSpeedKmh).toString(), unit: 'km/j' },
    { label: 'Maks', value: Math.round(summary.maxSpeedKmh).toString(), unit: 'km/j' },
  ];

  return (
    <View style={styles.container}>
      <View accessible accessibilityLabel={`Jarak ${formatRideDistance(summary.distanceKm)} kilometer`}>
        <Text variant="labelMedium" style={[muted, styles.eyebrow]}>JARAK</Text>
        <View style={styles.reading}>
          <Text variant="displaySmall">{formatRideDistance(summary.distanceKm)}</Text>
          <Text variant="titleMedium" style={{ color: theme.colors.primary }}>km</Text>
        </View>
      </View>
      <View style={[styles.grid, { borderColor: theme.colors.outlineVariant }]}>
        {items.map((item, index) => (
          <View key={item.label} accessible accessibilityLabel={`${item.label} ${item.value} ${item.unit}`} style={[styles.cell, index > 0 && { borderLeftWidth: 1, borderLeftColor: theme.colors.outlineVariant }]}>
            <Text variant="titleLarge">{item.value}<Text variant="labelSmall" style={muted}>{item.unit ? ` ${item.unit}` : ''}</Text></Text>
            <Text variant="bodySmall" style={muted}>{item.label}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: SPACING.lg },
  eyebrow: { letterSpacing: 1.2 },
  reading: { flexDirection: 'row', alignItems: 'baseline', gap: SPACING.sm },
  grid: { flexDirection: 'row', borderTopWidth: 1, borderBottomWidth: 1, paddingVertical: SPACING.md },
  cell: { flex: 1, paddingHorizontal: SPACING.md, gap: 2 },
});
