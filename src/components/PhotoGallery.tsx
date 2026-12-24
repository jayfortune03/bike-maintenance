import { useState } from 'react';
import { Image, Platform, Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { Button, HelperText, Modal, Portal, Text, useTheme } from 'react-native-paper';
import { RADII, SPACING } from '@/src/theme/theme';

export const MAX_GALLERY_PHOTOS = 12;

export type GalleryPhoto = { readonly key: string; readonly uri: string; readonly deletable: boolean };

type PhotoGalleryProps = {
  readonly photos: readonly GalleryPhoto[];
  readonly canAdd: boolean;
  readonly note: string;
  readonly onAdd: (assets: readonly ImagePicker.ImagePickerAsset[]) => Promise<void>;
  readonly onDelete: (key: string) => Promise<void>;
};

export function PhotoGallery({ photos, canAdd, note, onAdd, onDelete }: PhotoGalleryProps) {
  const theme = useTheme();
  const { width } = useWindowDimensions();
  const [viewing, setViewing] = useState<GalleryPhoto>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const remaining = MAX_GALLERY_PHOTOS - photos.length;
  const addEnabled = canAdd && Platform.OS !== 'web' && !busy;

  const run = async (action: () => Promise<void>, failure: string) => {
    setBusy(true);
    setError('');
    try {
      await action();
    } catch (cause) {
      setError(cause instanceof Error && cause.message ? cause.message : failure);
    } finally {
      setBusy(false);
    }
  };

  const addPhotos = () => run(async () => {
    const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsMultipleSelection: true, selectionLimit: remaining, quality: 0.8 });
    if (!result.canceled) await onAdd(result.assets.slice(0, remaining));
  }, 'Foto belum dapat ditambahkan. Coba lagi.');

  return (
    <View style={styles.container}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
        {photos.map((photo, index) => (
          <Pressable key={photo.key} accessibilityRole="imagebutton" accessibilityLabel={`Foto ${index + 1} dari ${photos.length}`} onPress={() => setViewing(photo)} style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}>
            <Image source={{ uri: photo.uri }} resizeMode="cover" style={[styles.thumb, { backgroundColor: theme.colors.surfaceVariant }]} />
          </Pressable>
        ))}
        {canAdd && remaining > 0 ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Tambah foto kendaraan"
            accessibilityState={{ disabled: !addEnabled, busy }}
            disabled={!addEnabled}
            onPress={() => { void addPhotos(); }}
            style={({ pressed }) => [styles.thumb, styles.add, { borderColor: theme.colors.outline, opacity: pressed || !addEnabled ? 0.6 : 1 }]}
          >
            <MaterialCommunityIcons name="image-plus" size={24} color={theme.colors.onSurfaceVariant} />
            <Text variant="labelMedium" style={{ color: theme.colors.onSurfaceVariant }}>{busy ? 'Menyimpan...' : 'Tambah foto'}</Text>
          </Pressable>
        ) : null}
        {!canAdd && photos.length === 0 ? <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>Belum ada foto.</Text> : null}
      </ScrollView>
      <HelperText type="info" visible>{Platform.OS === 'web' ? 'Foto dapat ditambahkan dari aplikasi Android atau iOS.' : note}</HelperText>
      {error ? <HelperText type="error" visible accessibilityLiveRegion="polite">{error}</HelperText> : null}

      <Portal>
        <Modal visible={viewing !== undefined} onDismiss={() => setViewing(undefined)} contentContainerStyle={[styles.viewer, { backgroundColor: theme.colors.surface }]}>
          {viewing ? <Image source={{ uri: viewing.uri }} resizeMode="contain" accessibilityLabel="Foto kendaraan" style={{ width: Math.min(width - SPACING.wide * 2, 720), aspectRatio: 4 / 3 }} /> : null}
          <View style={styles.viewerActions}>
            {viewing?.deletable ? (
              <Button textColor={theme.colors.error} icon="trash-can-outline" disabled={busy} loading={busy} contentStyle={styles.button} onPress={() => {
                const photo = viewing;
                void run(async () => { await onDelete(photo.key); setViewing(undefined); }, 'Foto belum dapat dihapus. Coba lagi.');
              }}>Hapus</Button>
            ) : null}
            <Button mode="contained" onPress={() => setViewing(undefined)} contentStyle={styles.button}>Tutup</Button>
          </View>
        </Modal>
      </Portal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: SPACING.xs },
  row: { gap: SPACING.sm, paddingVertical: SPACING.xs, alignItems: 'center' },
  thumb: { width: 128, height: 96, borderRadius: RADII.compact },
  add: { borderWidth: 1.5, borderStyle: 'dashed', alignItems: 'center', justifyContent: 'center', gap: SPACING.xs },
  viewer: { alignSelf: 'center', borderRadius: RADII.card, padding: SPACING.md, gap: SPACING.md, overflow: 'hidden' },
  viewerActions: { flexDirection: 'row', justifyContent: 'flex-end', gap: SPACING.sm },
  button: { minHeight: SPACING.touch },
});
