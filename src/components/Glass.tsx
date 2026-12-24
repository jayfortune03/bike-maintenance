import type { PropsWithChildren } from 'react';
import { Platform, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { BlurView } from 'expo-blur';
import Svg, { Defs, RadialGradient, Rect, Stop } from 'react-native-svg';
import { useTheme } from 'react-native-paper';
import { backdropColors, glassColors } from '@/src/theme/theme';

export function AmbientBackdrop() {
  const theme = useTheme();
  const colors = backdropColors(theme);
  return (
    <View pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={[StyleSheet.absoluteFill, { backgroundColor: colors.base }]}>
      <Svg width="100%" height="100%">
        <Defs>
          <RadialGradient id="warm" cx="8%" cy="4%" r="70%">
            <Stop offset="0" stopColor={colors.warm} stopOpacity={colors.warmOpacity} />
            <Stop offset="1" stopColor={colors.warm} stopOpacity={0} />
          </RadialGradient>
          <RadialGradient id="cool" cx="100%" cy="55%" r="75%">
            <Stop offset="0" stopColor={colors.cool} stopOpacity={colors.coolOpacity} />
            <Stop offset="1" stopColor={colors.cool} stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Rect width="100%" height="100%" fill="url(#warm)" />
        <Rect width="100%" height="100%" fill="url(#cool)" />
      </Svg>
    </View>
  );
}

// Real blur only where the platform blur is stable (iOS, web). Android's experimental blur ignores rounded
// clipping, lags behind scrolling and renders blank inside Modal windows, so Android gets a denser frosted tint.
const NATIVE_BLUR = Platform.OS !== 'android';

export function GlassFill({ sheet = false }: { readonly sheet?: boolean }) {
  const theme = useTheme();
  const glass = glassColors(theme);
  const fill = sheet ? glass.sheetFill : NATIVE_BLUR ? glass.fill : glass.frostedFill;
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {NATIVE_BLUR ? <BlurView tint={glass.tint} intensity={60} style={StyleSheet.absoluteFill} /> : null}
      <View style={[StyleSheet.absoluteFill, { backgroundColor: fill }]} />
    </View>
  );
}

export function GlassPanel({ children, style }: PropsWithChildren<{ readonly style?: StyleProp<ViewStyle> }>) {
  const theme = useTheme();
  return (
    <View style={[styles.panel, { borderColor: glassColors(theme).border }, style]}>
      <GlassFill />
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  panel: { overflow: 'hidden', borderWidth: StyleSheet.hairlineWidth, boxShadow: '0px 16px 40px rgba(0, 0, 0, 0.18), inset 0px 1px 0px rgba(255, 255, 255, 0.18)' },
});
