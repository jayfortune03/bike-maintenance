import { forwardRef, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { Extrapolation, interpolate, useAnimatedStyle, useSharedValue, type SharedValue } from 'react-native-reanimated';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { TabList, TabTrigger, Tabs, type TabTriggerSlotProps } from 'expo-router/ui';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { Text, useTheme } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { GlassFill } from '@/src/components/Glass';
import { SwipeTabPager } from '@/src/components/SwipeTabPager';
import { useAppStore } from '@/src/store/app.store';
import { LAYOUT, RADII, SPACING, glassColors, maintenanceStatusColors, panelColors } from '@/src/theme/theme';

type Tab = {
  readonly name: 'index' | 'garage' | 'maintenance' | 'settings';
  readonly href: '/' | '/garage' | '/maintenance' | '/settings';
  readonly label: string;
  readonly activeIcon: keyof typeof MaterialCommunityIcons.glyphMap;
  readonly inactiveIcon: keyof typeof MaterialCommunityIcons.glyphMap;
};

const LEFT_TABS: readonly Tab[] = [
  { name: 'index', href: '/', label: 'Beranda', activeIcon: 'view-dashboard', inactiveIcon: 'view-dashboard-outline' },
  { name: 'garage', href: '/garage', label: 'Garasi', activeIcon: 'garage', inactiveIcon: 'garage-variant' },
];
const RIGHT_TABS: readonly Tab[] = [
  { name: 'maintenance', href: '/maintenance', label: 'Perawatan', activeIcon: 'wrench-clock', inactiveIcon: 'wrench-clock-outline' },
  { name: 'settings', href: '/settings', label: 'Pengaturan', activeIcon: 'cog', inactiveIcon: 'cog-outline' },
];
const TAB_NAMES = ['index', 'garage', 'maintenance', 'settings'] as const;
const RIDE_BUTTON = 52;
const SLOT_COUNT = 5;
// Pager pages 0..3 map to bar slots 0, 1, 3, 4: slot 2 is the Ride button, which the lens passes under.
const PAGER_STOPS = [0, 1, 2, 3];
const LENS_SLOTS = [0, 1, 3, 4];
const LENS_INSET = 4;

function TabLens({ barWidth, position }: { readonly barWidth: number; readonly position: SharedValue<number> }) {
  const theme = useTheme();
  const slotWidth = (barWidth - SPACING.xs * 2) / SLOT_COUNT;
  const style = useAnimatedStyle(() => ({
    transform: [{ translateX: SPACING.xs + LENS_INSET + interpolate(position.value, PAGER_STOPS, LENS_SLOTS, Extrapolation.CLAMP) * slotWidth }],
  }), [slotWidth]);
  if (!barWidth) return null;
  return <Animated.View pointerEvents="none" style={[styles.lens, { width: slotWidth - LENS_INSET * 2, backgroundColor: theme.colors.surfaceVariant, borderColor: theme.colors.outlineVariant }, style]} />;
}

type TabBarButtonProps = Omit<TabTriggerSlotProps, 'children'> & Pick<Tab, 'label' | 'activeIcon' | 'inactiveIcon'>;

const TabBarButton = forwardRef<View, TabBarButtonProps>(function TabBarButton(
  { label, activeIcon, inactiveIcon, isFocused = false, ...pressableProps },
  ref,
) {
  const theme = useTheme();
  const color = isFocused ? theme.colors.onSurface : theme.colors.onSurfaceVariant;

  return (
    <Pressable
      ref={ref}
      {...pressableProps}
      accessibilityRole="tab"
      accessibilityState={{ selected: isFocused }}
      aria-selected={isFocused}
      style={({ pressed }) => [styles.tabButton, { opacity: pressed ? 0.7 : 1 }]}
    >
      <MaterialCommunityIcons name={isFocused ? activeIcon : inactiveIcon} size={22} color={isFocused ? theme.colors.primary : color} />
      <Text variant="labelSmall" numberOfLines={1} style={[styles.label, { color }]}>{label}</Text>
    </Pressable>
  );
});

function RideButton() {
  const theme = useTheme();
  const router = useRouter();
  const activeRide = useAppStore((state) => state.activeRide);
  const panel = panelColors(theme);

  return (
    <View style={styles.rideSlot}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={activeRide ? 'Buka ride yang sedang berjalan' : 'Mulai ride'}
        onPress={() => router.push('/ride')}
        style={({ pressed }) => [styles.rideButton, { backgroundColor: panel.accent.primary, opacity: pressed ? 0.85 : 1 }]}
      >
        <MaterialCommunityIcons name={activeRide ? 'record-circle-outline' : 'map-marker-path'} size={26} color={panel.accent.onPrimary} />
        {activeRide ? <View style={[styles.liveDot, { backgroundColor: maintenanceStatusColors(theme.dark).overdue, borderColor: panel.accent.primary }]} /> : null}
      </Pressable>
    </View>
  );
}

function renderTabs(tabs: readonly Tab[]) {
  return tabs.map((tab) => (
    <TabTrigger key={tab.name} name={tab.name} href={tab.href} reset="never" asChild>
      <TabBarButton label={tab.label} activeIcon={tab.activeIcon} inactiveIcon={tab.inactiveIcon} />
    </TabTrigger>
  ));
}

export default function TabsLayout() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const [barWidth, setBarWidth] = useState(0);
  const pagerPosition = useSharedValue(0);

  return (
    <GestureHandlerRootView style={[styles.fill, { backgroundColor: theme.colors.background }]}>
      <Tabs>
        <SwipeTabPager tabNames={TAB_NAMES} position={pagerPosition} />
        <TabList
          accessibilityRole="tablist"
          onLayout={(event) => setBarWidth(event.nativeEvent.layout.width)}
          style={[styles.tabBar, { bottom: Math.max(insets.bottom, SPACING.md), borderColor: glassColors(theme).border }]}
        >
          <GlassFill />
          <TabLens barWidth={barWidth} position={pagerPosition} />
          {renderTabs(LEFT_TABS)}
          <RideButton />
          {renderTabs(RIGHT_TABS)}
        </TabList>
      </Tabs>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  tabBar: {
    position: 'absolute',
    left: SPACING.lg,
    right: SPACING.lg,
    maxWidth: 560,
    alignSelf: 'center',
    height: LAYOUT.tabBarHeight,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.xs,
    borderRadius: RADII.pill,
    borderWidth: StyleSheet.hairlineWidth,
    overflow: 'hidden',
    boxShadow: '0px 16px 40px rgba(0, 0, 0, 0.22), inset 0px 1px 0px rgba(255, 255, 255, 0.18)',
  },
  tabButton: { flex: 1, minHeight: 56, alignItems: 'center', justifyContent: 'center', gap: 2 },
  lens: { position: 'absolute', left: 0, top: 6, bottom: 6, borderRadius: RADII.pill, borderWidth: StyleSheet.hairlineWidth, boxShadow: 'inset 0px 1px 0px rgba(255, 255, 255, 0.14)' },
  label: { fontWeight: '600' },
  rideSlot: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  rideButton: {
    width: RIDE_BUTTON,
    height: RIDE_BUTTON,
    borderRadius: RADII.pill,
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0px 6px 16px rgba(0, 0, 0, 0.25)',
  },
  liveDot: { position: 'absolute', top: 8, right: 8, width: 12, height: 12, borderRadius: 6, borderWidth: 2 },
});
