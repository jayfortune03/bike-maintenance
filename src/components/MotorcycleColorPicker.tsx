import { Pressable, StyleSheet, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { ActivityIndicator, Button, Text, useTheme } from 'react-native-paper';
import type { DetectedColor } from '@/src/components/useDetectedVehicleColor';
import { MOTORCYCLE_COLORS, type MotorcycleColor } from '@/src/data/motorcycle-colors';
import { contrastTextColor } from '@/src/theme/accent';
import { CARD_SHADOW, RADII, SPACING } from '@/src/theme/theme';

const SWATCH = 44;

export function MotorcycleColorPicker({ selected, onSelect, detected }: {
  selected: MotorcycleColor;
  onSelect: (color: MotorcycleColor) => void;
  detected?: DetectedColor;
}) {
  const theme = useTheme();
  const muted = { color: theme.colors.onSurfaceVariant };
  const suggestion = detected?.color;

  return (
    <View style={[styles.container, CARD_SHADOW, { backgroundColor: theme.colors.surface, borderColor: theme.colors.outlineVariant }]}>
      <View style={styles.header}>
        <Text variant="titleMedium">Warna kendaraan</Text>
        <Text variant="bodyMedium" style={muted}>{selected.name}</Text>
      </View>
      {detected?.detecting ? (
        <View style={[styles.suggestion, { backgroundColor: theme.colors.surfaceVariant }]}>
          <ActivityIndicator size={18} />
          <Text variant="bodyMedium" style={styles.fill}>Membaca warna dari foto...</Text>
        </View>
      ) : suggestion ? (
        <View style={[styles.suggestion, { backgroundColor: theme.colors.surfaceVariant }]} accessibilityLiveRegion="polite">
          <View style={[styles.dot, { backgroundColor: suggestion.value, borderColor: theme.colors.outline }]} />
          <Text variant="bodyMedium" style={styles.fill}>Dari foto: <Text variant="titleSmall">{suggestion.name}</Text></Text>
          {suggestion.value === selected.value
            ? <Text variant="labelLarge" style={{ color: theme.colors.primary }}>Dipakai</Text>
            : <Button compact mode="contained-tonal" onPress={() => onSelect(suggestion)}>Pakai</Button>}
        </View>
      ) : null}
      <View style={styles.grid} accessibilityRole="radiogroup" accessibilityLabel="Pilihan warna kendaraan">
        {MOTORCYCLE_COLORS.map((color) => {
          const isSelected = selected.value === color.value;
          return (
            <Pressable
              key={color.value}
              accessibilityRole="radio"
              accessibilityLabel={`Warna ${color.name}`}
              accessibilityState={{ checked: isSelected }}
              onPress={() => onSelect(color)}
              style={({ pressed }) => [styles.item, { opacity: pressed ? 0.7 : 1 }]}
            >
              <View style={[styles.ring, { borderColor: isSelected ? theme.colors.primary : 'transparent' }]}>
                <View style={[styles.swatch, { backgroundColor: color.value, borderColor: theme.colors.outline }]}>
                  {isSelected ? <MaterialCommunityIcons name="check" size={22} color={contrastTextColor(color.value)} /> : null}
                </View>
              </View>
              <Text variant="bodySmall" numberOfLines={2} style={[styles.label, isSelected ? { color: theme.colors.onSurface, fontWeight: '700' } : muted]}>{color.name}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: SPACING.lg, padding: SPACING.xl, borderRadius: RADII.card, borderWidth: 1 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', gap: SPACING.md },
  suggestion: { flexDirection: 'row', alignItems: 'center', gap: SPACING.md, minHeight: SPACING.touch, paddingHorizontal: SPACING.md, paddingVertical: SPACING.sm, borderRadius: RADII.compact },
  dot: { width: 22, height: 22, borderRadius: RADII.pill, borderWidth: StyleSheet.hairlineWidth },
  fill: { flex: 1 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', rowGap: SPACING.md },
  item: { width: '25%', alignItems: 'center', gap: SPACING.xs, minHeight: SPACING.touch, paddingHorizontal: 2 },
  ring: { padding: 3, borderRadius: RADII.pill, borderWidth: 2 },
  swatch: { width: SWATCH, height: SWATCH, borderRadius: RADII.pill, borderWidth: StyleSheet.hairlineWidth, alignItems: 'center', justifyContent: 'center' },
  label: { textAlign: 'center' },
});
