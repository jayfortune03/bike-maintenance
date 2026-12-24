import { Pressable, StyleSheet, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Text, useTheme } from 'react-native-paper';
import Animated, { FadeInDown, useReducedMotion } from 'react-native-reanimated';
import type { Motorcycle } from '@/src/domain/types';
import { MotorcycleVisual } from '@/src/components/MotorcycleVisual';
import { CARD_SHADOW, RADII, SPACING } from '@/src/theme/theme';

type MotorcycleCardProps = {
  readonly motorcycle: Motorcycle;
  readonly active: boolean;
  readonly onPress: () => void;
  readonly index?: number;
};

export function MotorcycleCard({ motorcycle, active, onPress, index = 0 }: MotorcycleCardProps) {
  const theme = useTheme();
  const reducedMotion = useReducedMotion();
  const titleColor = theme.colors.onSurface;
  const supportingColor = theme.colors.onSurfaceVariant;

  return (
    <Animated.View entering={reducedMotion ? undefined : FadeInDown.delay(Math.min(index, 5) * 55).duration(260)}>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ selected: active }}
        accessibilityLabel={`${motorcycle.nickname}, ${motorcycle.brand} ${motorcycle.model}, ${motorcycle.currentOdometer.toLocaleString('id-ID')} kilometer${active ? ', kendaraan aktif' : ''}`}
        onPress={onPress}
        style={({ pressed }) => [
          styles.card,
          CARD_SHADOW,
          {
            backgroundColor: theme.colors.surface,
            borderColor: active ? theme.colors.primary : theme.colors.outlineVariant,
            opacity: pressed ? 0.82 : 1,
          },
        ]}
      >
        <MotorcycleVisual color={motorcycle.themeColor} photoUri={motorcycle.photoUri} type={motorcycle.type} size={64} />
        <View style={styles.copy}>
          <View style={styles.heading}>
            <Text variant="titleMedium" style={[styles.name, { color: titleColor }]}>
              {motorcycle.nickname}
            </Text>
            {active ? (
              <View
                accessibilityElementsHidden
                importantForAccessibility="no-hide-descendants"
                style={[styles.active, { backgroundColor: theme.colors.primaryContainer }]}
              >
                <MaterialCommunityIcons name="check-circle" size={14} color={theme.colors.onPrimaryContainer} />
                <Text variant="labelSmall" style={{ color: theme.colors.onPrimaryContainer }}>
                  AKTIF
                </Text>
              </View>
            ) : null}
          </View>
          <Text variant="bodyMedium" numberOfLines={1} style={{ color: supportingColor }}>
            {motorcycle.brand} {motorcycle.model}
          </Text>
          <View style={styles.meta}>
            <MaterialCommunityIcons name="speedometer" size={16} color={supportingColor} />
            <Text variant="bodySmall" style={{ color: supportingColor }}>
              {motorcycle.currentOdometer.toLocaleString('id-ID')} km
            </Text>
          </View>
        </View>
        <MaterialCommunityIcons name="chevron-right" size={24} color={supportingColor} />
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    minHeight: 104,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: RADII.card,
    padding: SPACING.lg,
    marginBottom: SPACING.md,
    gap: SPACING.md,
  },
  copy: { flex: 1, minWidth: 0 },
  heading: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
    alignItems: 'center',
    marginBottom: SPACING.xs,
  },
  name: { flexGrow: 1, flexShrink: 1 },
  active: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 2,
    borderRadius: RADII.pill,
  },
  meta: { flexDirection: 'row', alignItems: 'center', gap: SPACING.xs, marginTop: SPACING.sm },
});
