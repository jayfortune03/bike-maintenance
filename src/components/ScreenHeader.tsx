import { StyleSheet, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Text, useTheme } from 'react-native-paper';
import { RADII, SPACING } from '@/src/theme/theme';

type ScreenHeaderProps = {
  readonly icon: keyof typeof MaterialCommunityIcons.glyphMap;
  readonly title: string;
  readonly description: string;
};

export function ScreenHeader({ icon, title, description }: ScreenHeaderProps) {
  const theme = useTheme();

  return (
    <View style={styles.header}>
      <View style={styles.copy}>
        <Text accessibilityRole="header" variant="headlineSmall">
          {title}
        </Text>
        <Text variant="bodyMedium" style={[styles.description, { color: theme.colors.onSurfaceVariant }]}>
          {description}
        </Text>
      </View>
      <View
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        style={[styles.icon, { backgroundColor: theme.colors.surface, borderColor: theme.colors.outlineVariant }]}
      >
        <MaterialCommunityIcons name={icon} size={20} color={theme.colors.onSurface} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'flex-start', gap: SPACING.lg, marginBottom: SPACING.xxl },
  icon: { width: 44, height: 44, borderRadius: RADII.pill, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  copy: { flex: 1, minWidth: 0 },
  description: { marginTop: SPACING.xs },
});
