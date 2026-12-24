import { Pressable, StyleSheet, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Text, useTheme } from 'react-native-paper';
import type { RemoteMotorcycle } from '@/src/auth/contracts';
import { membershipRoleLabel } from '@/src/domain/shared-motorcycle';
import { CARD_SHADOW, RADII, SPACING } from '@/src/theme/theme';

export function SharedMotorcycleCard({ motorcycle, onPress }: { readonly motorcycle: RemoteMotorcycle; readonly onPress: () => void }) {
  const theme = useTheme();
  const role = membershipRoleLabel(motorcycle);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${motorcycle.name}, kendaraan bersama, ${motorcycle.odometerKm.toLocaleString('id-ID')} kilometer, peran ${role}`}
      accessibilityHint="Buka riwayat kondisi kendaraan bersama"
      onPress={onPress}
      style={({ pressed }) => [styles.card, CARD_SHADOW, { backgroundColor: theme.colors.surface, borderColor: theme.colors.outlineVariant, opacity: pressed ? 0.82 : 1 }]}
    >
      <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={[styles.visual, { backgroundColor: theme.colors.surfaceVariant }]}>
        <MaterialCommunityIcons name="motorbike" size={26} color={theme.colors.onSurface} />
        <View style={[styles.sharedDot, { backgroundColor: theme.colors.inverseSurface, borderColor: theme.colors.surface }]}>
          <MaterialCommunityIcons name="account-multiple" size={11} color={theme.colors.inverseOnSurface} />
        </View>
      </View>
      <View style={styles.copy}>
        <Text variant="titleMedium" numberOfLines={1}>{motorcycle.name}</Text>
        <View style={styles.meta}>
          <View style={[styles.badge, { backgroundColor: theme.colors.surfaceVariant }]}>
            <Text variant="labelSmall" style={{ color: theme.colors.onSurface }}>Bersama · {role}</Text>
          </View>
          <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>{motorcycle.odometerKm.toLocaleString('id-ID')} km</Text>
        </View>
      </View>
      <MaterialCommunityIcons name="chevron-right" size={22} color={theme.colors.onSurfaceVariant} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { minHeight: 84, flexDirection: 'row', alignItems: 'center', gap: SPACING.md, borderWidth: 1, borderRadius: RADII.card, padding: SPACING.md, marginBottom: SPACING.md },
  visual: { width: 56, height: 56, borderRadius: RADII.compact, alignItems: 'center', justifyContent: 'center' },
  sharedDot: { position: 'absolute', right: -4, bottom: -4, width: 22, height: 22, borderRadius: 11, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  copy: { flex: 1, minWidth: 0, gap: SPACING.xs },
  meta: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: SPACING.sm },
  badge: { paddingHorizontal: SPACING.sm, paddingVertical: 2, borderRadius: RADII.pill },
});
