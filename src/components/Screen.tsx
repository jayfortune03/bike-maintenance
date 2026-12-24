import type { PropsWithChildren } from 'react';
import { ScrollView, StyleSheet, useWindowDimensions } from 'react-native';
import { useSegments } from 'expo-router';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeInDown, useReducedMotion } from 'react-native-reanimated';
import { AmbientBackdrop } from '@/src/components/Glass';
import { LAYOUT, SPACING } from '@/src/theme/theme';

export function Screen({ children, scroll = true }: PropsWithChildren<{ scroll?: boolean }>) {
  const reducedMotion = useReducedMotion();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const [rootSegment] = useSegments();
  const inTabs = rootSegment === '(tabs)';
  const paddingBottom = inTabs ? LAYOUT.tabBarHeight + Math.max(insets.bottom, SPACING.md) + SPACING.xxl : SPACING.touch;
  const content = scroll ? <ScrollView automaticallyAdjustKeyboardInsets contentContainerStyle={[styles.content, { paddingBottom, paddingHorizontal: width >= LAYOUT.wideBreakpoint ? LAYOUT.wideGutter : LAYOUT.compactGutter }]} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">{children}</ScrollView> : children;
  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.screen}>
      <AmbientBackdrop />
      <Animated.View entering={reducedMotion || inTabs ? undefined : FadeInDown.delay(30).duration(260)} style={styles.contentWrap}>{content}</Animated.View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({ screen: { flex: 1 }, contentWrap: { flex: 1 }, content: { paddingTop: SPACING.xxl, width: '100%', maxWidth: LAYOUT.contentMaxWidth, alignSelf: 'center' } });
