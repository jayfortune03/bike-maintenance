import type { Motorcycle } from '@/src/domain/types';
import { useAppStore } from '@/src/store/app.store';
import { MAX_GALLERY_PHOTOS, PhotoGallery } from '@/src/components/PhotoGallery';

export function MotorcycleGallery({ motorcycle }: { readonly motorcycle: Motorcycle }) {
  const addGalleryPhotos = useAppStore((state) => state.addGalleryPhotos);
  const removeGalleryPhoto = useAppStore((state) => state.removeGalleryPhoto);

  return (
    <PhotoGallery
      photos={(motorcycle.galleryUris ?? []).map((uri) => ({ key: uri, uri, deletable: true }))}
      canAdd
      note={`Simpan sampai ${MAX_GALLERY_PHOTOS} foto modifikasi, kondisi, atau detail kendaraan. Foto tersimpan di perangkat ini.`}
      onAdd={async (assets) => addGalleryPhotos(motorcycle.id, assets.map((asset) => asset.uri))}
      onDelete={async (uri) => removeGalleryPhoto(motorcycle.id, uri)}
    />
  );
}
