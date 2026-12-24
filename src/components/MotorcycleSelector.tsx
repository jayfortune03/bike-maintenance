import { Pressable, StyleSheet, View } from 'react-native';
import { Text, useTheme } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import type { Motorcycle } from '@/src/domain/types';
import { MotorcycleVisual } from '@/src/components/MotorcycleVisual';
import { RADII, SPACING } from '@/src/theme/theme';

export function MotorcycleSelector({ motorcycle, onPress }: { motorcycle: Motorcycle; onPress: () => void }) {
  const theme = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Pilih kendaraan, saat ini ${motorcycle.nickname}`}
      accessibilityHint="Buka daftar kendaraan"
      onPress={onPress}
      style={({ pressed }) => [styles.container, { backgroundColor: theme.colors.surface, borderColor: theme.colors.outlineVariant, opacity: pressed ? 0.78 : 1 }]}
    >
      <MotorcycleVisual color={motorcycle.themeColor} photoUri={motorcycle.photoUri} type={motorcycle.type} size={40} />
      <View style={styles.copy}>
        <Text variant="titleSmall" numberOfLines={1}>{motorcycle.nickname}</Text>
        <Text variant="bodySmall" numberOfLines={1} style={{ color: theme.colors.onSurfaceVariant }}>{motorcycle.brand} {motorcycle.model}</Text>
      </View>
      <View style={[styles.change, { backgroundColor: theme.colors.surfaceVariant }]}>
        <Text variant="labelMedium">Ganti</Text>
        <MaterialCommunityIcons name="unfold-more-horizontal" size={16} color={theme.colors.onSurface} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: { minHeight: 64, flexDirection: 'row', gap: SPACING.md, alignItems: 'center', borderWidth: 1, borderRadius: RADII.card, paddingVertical: SPACING.md, paddingLeft: SPACING.md, paddingRight: SPACING.md },
  copy: { flex: 1, minWidth: 0 },
  change: { minHeight: 36, flexDirection: 'row', alignItems: 'center', gap: SPACING.xs, paddingHorizontal: SPACING.md, borderRadius: RADII.pill },
});
