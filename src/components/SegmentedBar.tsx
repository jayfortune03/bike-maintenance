import { StyleSheet, View, type ViewProps } from 'react-native';

type SegmentedBarProps = Pick<ViewProps, 'accessible' | 'accessibilityRole' | 'accessibilityLabel' | 'accessibilityValue'> & {
  readonly fraction: number;
  readonly color: string;
  readonly trackColor: string;
  readonly segments?: number;
  readonly height?: number;
};

export function SegmentedBar({ fraction, color, trackColor, segments = 12, height = 8, ...accessibility }: SegmentedBarProps) {
  const clamped = Math.min(1, Math.max(0, fraction));
  const filled = clamped > 0 ? Math.max(1, Math.round(clamped * segments)) : 0;
  return (
    <View {...accessibility} style={styles.row}>
      {Array.from({ length: segments }, (_, index) => (
        <View key={index} style={[styles.segment, { height, backgroundColor: index < filled ? color : trackColor }]} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 3 },
  segment: { flex: 1, borderRadius: 2 },
});
