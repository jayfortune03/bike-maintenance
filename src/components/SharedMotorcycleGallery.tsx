import { useCallback, useEffect, useRef, useState } from 'react';
import { HelperText } from 'react-native-paper';
import type { MotorcyclePhoto, RemoteMotorcycle } from '@/src/auth/contracts';
import { SessionExpiredError, StaleSessionError } from '@/src/auth/errors';
import { accountApi } from '@/src/auth/runtime';
import { apiUrl } from '@/src/auth/transport';
import { currentMembershipRole } from '@/src/domain/shared-motorcycle';
import { sharedPhotoErrorMessage, uploadSharedPhoto } from '@/src/services/shared-photos';
import { MAX_GALLERY_PHOTOS, PhotoGallery } from '@/src/components/PhotoGallery';

export function SharedMotorcycleGallery({ motorcycle, userEmail }: { readonly motorcycle: RemoteMotorcycle; readonly userEmail: string }) {
  const request = useRef(0);
  const [photos, setPhotos] = useState<readonly MotorcyclePhoto[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const role = currentMembershipRole(motorcycle);

  const refresh = useCallback(async () => {
    const current = ++request.current;
    setLoading(true);
    setLoadError('');
    try {
      const next = await accountApi.listPhotos(motorcycle.id);
      if (current === request.current) setPhotos(next);
    } catch (error) {
      if (current !== request.current || error instanceof StaleSessionError || error instanceof SessionExpiredError) return;
      const message = sharedPhotoErrorMessage(error);
      if (message === undefined) throw error;
      setLoadError(message);
    } finally {
      if (current === request.current) setLoading(false);
    }
  }, [motorcycle.id]);

  useEffect(() => {
    void refresh();
    return () => { ++request.current; };
  }, [refresh]);

  const withApiErrors = async (action: () => Promise<void>) => {
    try {
      await action();
    } catch (error) {
      throw new Error(sharedPhotoErrorMessage(error) ?? (error instanceof Error ? error.message : ''));
    } finally {
      await refresh();
    }
  };

  return (
    <>
      {loading && photos.length === 0 ? <HelperText type="info" visible>Memuat foto...</HelperText> : null}
      {loadError ? <HelperText type="error" visible accessibilityRole="alert">{loadError}</HelperText> : null}
      <PhotoGallery
        photos={photos.map((photo) => ({ key: photo.id, uri: apiUrl(photo.path), deletable: role === 'OWNER' || photo.uploaderEmail === userEmail }))}
        canAdd={!loadError && (role === 'OWNER' || role === 'EDITOR')}
        note={`Sampai ${MAX_GALLERY_PHOTOS} foto, terlihat oleh semua anggota kendaraan ini.`}
        onAdd={(assets) => withApiErrors(async () => {
          for (const asset of assets) await uploadSharedPhoto(motorcycle.id, asset);
        })}
        onDelete={(photoId) => withApiErrors(() => accountApi.deletePhoto(motorcycle.id, photoId))}
      />
    </>
  );
}
