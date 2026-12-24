import { useState } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Text, useTheme } from 'react-native-paper';
import type { RidePoint } from '@/src/domain/ride';
import { RADII, SPACING } from '@/src/theme/theme';

const MAX_SEGMENTS = 240;
const PADDING = 24;

type RouteSketchProps = { readonly points: readonly RidePoint[]; readonly style?: StyleProp<ViewStyle> };

export function RouteSketch({ points, style }: RouteSketchProps) {
  const theme = useTheme();
  const [size, setSize] = useState({ width: 0, height: 0 });
  const step = Math.max(1, Math.ceil(points.length / MAX_SEGMENTS));
  const sampled = points.filter((_, index) => index % step === 0 || index === points.length - 1);
  const latitudes = sampled.map((point) => point.latitude);
  const longitudes = sampled.map((point) => point.longitude);
  const [minLat, maxLat, minLon, maxLon] = [Math.min(...latitudes), Math.max(...latitudes), Math.min(...longitudes), Math.max(...longitudes)];
  const span = Math.max(maxLat - minLat, maxLon - minLon, 1e-6);
  const scale = Math.min(size.width - PADDING * 2, size.height - PADDING * 2) / span;
  const project = (point: RidePoint) => ({
    x: size.width / 2 + (point.longitude - (minLon + maxLon) / 2) * scale,
    y: size.height / 2 - (point.latitude - (minLat + maxLat) / 2) * scale,
  });
  const projected = size.width > 0 ? sampled.map(project) : [];

  return (
    <View
      onLayout={(event) => setSize({ width: event.nativeEvent.layout.width, height: event.nativeEvent.layout.height })}
      accessibilityLabel={points.length > 1 ? 'Sketsa rute ride' : 'Rute belum tersedia'}
      style={[styles.container, { backgroundColor: theme.colors.surfaceVariant }, style]}
    >
      {projected.slice(1).map((end, index) => {
        const start = projected[index]!;
        const length = Math.hypot(end.x - start.x, end.y - start.y);
        const angle = Math.atan2(end.y - start.y, end.x - start.x);
        return (
          <View
            key={index}
            style={[styles.segment, {
              width: length + 2,
              left: (start.x + end.x) / 2 - (length + 2) / 2,
              top: (start.y + end.y) / 2 - 2,
              backgroundColor: theme.colors.primary,
              transform: [{ rotate: `${angle}rad` }],
            }]}
          />
        );
      })}
      {projected.length > 0 ? <View style={[styles.dot, { left: projected[0]!.x - 7, top: projected[0]!.y - 7, borderColor: theme.colors.primary, backgroundColor: theme.colors.surface }]} /> : null}
      {projected.length > 1 ? <View style={[styles.dot, { left: projected.at(-1)!.x - 7, top: projected.at(-1)!.y - 7, borderColor: theme.colors.surface, backgroundColor: theme.colors.primary }]} /> : null}
      {points.length < 2 ? (
        <View style={styles.empty}>
          <MaterialCommunityIcons name="map-marker-path" size={28} color={theme.colors.onSurfaceVariant} />
          <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>Rute muncul setelah kamu mulai bergerak.</Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { overflow: 'hidden', borderRadius: RADII.card },
  segment: { position: 'absolute', height: 4, borderRadius: 2 },
  dot: { position: 'absolute', width: 14, height: 14, borderRadius: 7, borderWidth: 3 },
  empty: { ...StyleSheet.absoluteFillObject, alignItems: 'center', justifyContent: 'center', gap: SPACING.sm, padding: SPACING.lg },
});
