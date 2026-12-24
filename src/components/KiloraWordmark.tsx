import { StyleSheet, View } from 'react-native';
import Svg, { G, Path } from 'react-native-svg';
import { Text, useTheme } from 'react-native-paper';
import { FONTS, SPACING } from '@/src/theme/theme';

const MARK_ASPECT = 492 / 668;

// Same K as assets/branding/mark.svg: cream stem, amber leg that doubles as a road with lane dashes.
export function KiloraMark({ size }: { readonly size: number }) {
  const theme = useTheme();
  return (
    <Svg width={size * MARK_ASPECT} height={size} viewBox="266 178 492 668" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <G transform="translate(-18 0)">
        <Path d="M360 250 V774" stroke={theme.colors.onSurface} strokeWidth={128} strokeLinecap="round" />
        <Path d="M690 260 L430 520 L700 774" fill="none" stroke={theme.colors.primary} strokeWidth={128} strokeLinecap="round" strokeLinejoin="round" />
        <Path d="M506 591 L624 703" stroke={theme.colors.background} strokeWidth={16} strokeLinecap="round" strokeDasharray="34 30" />
      </G>
    </Svg>
  );
}

export function KiloraWordmark({ tagline }: { readonly tagline?: string }) {
  const theme = useTheme();
  return (
    <View accessible accessibilityRole="header" accessibilityLabel={tagline ? `Kilora. ${tagline}` : 'Kilora'} style={styles.wrap}>
      <View style={styles.row}>
        <KiloraMark size={46} />
        <Text style={[styles.name, { color: theme.colors.onSurface }]}>Kilora</Text>
      </View>
      {tagline ? <Text variant="bodyMedium" style={{ color: theme.colors.onSurfaceVariant }}>{tagline}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: SPACING.sm, marginBottom: SPACING.xxl },
  row: { flexDirection: 'row', alignItems: 'center', gap: SPACING.md },
  name: { fontFamily: FONTS.gauge, fontSize: 44, lineHeight: 48, letterSpacing: 0.5 },
});
