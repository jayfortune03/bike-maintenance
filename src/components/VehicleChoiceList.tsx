import { Pressable, StyleSheet, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Button, HelperText, Text, useTheme } from 'react-native-paper';
import { useSharedMotorcycles } from '@/src/auth/useSharedMotorcycles';
import { MotorcycleVisual } from '@/src/components/MotorcycleVisual';
import type { RideMotorcycle } from '@/src/domain/ride';
import { membershipRoleLabel } from '@/src/domain/shared-motorcycle';
import type { Motorcycle } from '@/src/domain/types';
import { useAppStore } from '@/src/store/app.store';
import { CARD_SHADOW, RADII, SPACING } from '@/src/theme/theme';

export type VehicleChoice = RideMotorcycle & { readonly detail: string; readonly local?: Motorcycle };

export function useVehicleChoices() {
  const motorcycles = useAppStore((state) => state.motorcycles);
  const shared = useSharedMotorcycles();
  const choices: VehicleChoice[] = [
    ...motorcycles.map((item) => ({ motorcycleId: item.id, motorcycleName: item.nickname, shared: false, local: item, detail: `${item.brand} ${item.model} · ${item.currentOdometer.toLocaleString('id-ID')} km` })),
    ...shared.motorcycles.map((item) => ({ motorcycleId: item.id, motorcycleName: item.name, shared: true, detail: `Bersama · ${membershipRoleLabel(item)} · ${item.odometerKm.toLocaleString('id-ID')} km` })),
  ];
  return { choices, loadingShared: shared.signedIn && shared.loading };
}

type VehicleChoiceListProps = {
  readonly choices: readonly VehicleChoice[];
  readonly selectedId?: string;
  readonly onSelect: (id: string) => void;
  readonly loadingShared: boolean;
  readonly label: string;
};

export function VehicleChoiceList({ choices, selectedId, onSelect, loadingShared, label }: VehicleChoiceListProps) {
  const theme = useTheme();
  const router = useRouter();
  const muted = { color: theme.colors.onSurfaceVariant };

  if (choices.length === 0) return (
    <View style={[styles.surface, CARD_SHADOW, { backgroundColor: theme.colors.surface, borderColor: theme.colors.outlineVariant }]}>
      <Text variant="titleSmall">{loadingShared ? 'Memuat kendaraan...' : 'Belum ada kendaraan'}</Text>
      <Text variant="bodySmall" style={muted}>Tambahkan kendaraan di Garasi dulu.</Text>
      <Button mode="contained" onPress={() => router.push('/motorcycle/add')} contentStyle={styles.button} style={styles.emptyButton}>Tambah kendaraan</Button>
    </View>
  );

  return (
    <>
      <View accessibilityRole="radiogroup" accessibilityLabel={label} style={styles.choices}>
        {choices.map((choice) => {
          const active = choice.motorcycleId === selectedId;
          return (
            <Pressable
              key={choice.motorcycleId}
              accessibilityRole="radio"
              accessibilityState={{ checked: active }}
              accessibilityLabel={`${choice.motorcycleName}, ${choice.detail}`}
              onPress={() => onSelect(choice.motorcycleId)}
              style={({ pressed }) => [styles.choice, { backgroundColor: theme.colors.surface, borderColor: active ? theme.colors.primary : theme.colors.outlineVariant, borderWidth: active ? 2 : 1, opacity: pressed ? 0.8 : 1 }]}
            >
              {choice.local ? (
                <MotorcycleVisual color={choice.local.themeColor} photoUri={choice.local.photoUri} type={choice.local.type} size={44} />
              ) : (
                <View style={[styles.sharedVisual, { backgroundColor: theme.colors.surfaceVariant }]}><MaterialCommunityIcons name="account-multiple" size={22} color={theme.colors.onSurface} /></View>
              )}
              <View style={styles.copy}>
                <Text variant="titleSmall" numberOfLines={1}>{choice.motorcycleName}</Text>
                <Text variant="bodySmall" numberOfLines={1} style={muted}>{choice.detail}</Text>
              </View>
              <MaterialCommunityIcons name={active ? 'radiobox-marked' : 'radiobox-blank'} size={22} color={active ? theme.colors.primary : theme.colors.outline} />
            </Pressable>
          );
        })}
      </View>
      {loadingShared ? <HelperText type="info" visible>Memuat kendaraan bersama...</HelperText> : null}
    </>
  );
}

const styles = StyleSheet.create({
  surface: { borderWidth: 1, borderRadius: RADII.card, padding: SPACING.lg, gap: SPACING.xs },
  button: { minHeight: SPACING.touch },
  emptyButton: { marginTop: SPACING.md, alignSelf: 'flex-start' },
  choices: { gap: SPACING.sm },
  choice: { minHeight: 68, flexDirection: 'row', alignItems: 'center', gap: SPACING.md, borderRadius: RADII.card, padding: SPACING.md },
  sharedVisual: { width: 44, height: 44, borderRadius: RADII.compact, alignItems: 'center', justifyContent: 'center' },
  copy: { flex: 1, minWidth: 0 },
});
