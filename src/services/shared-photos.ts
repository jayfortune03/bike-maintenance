import type { ImagePickerAsset } from 'expo-image-picker';
import { PHOTO_CONTENT_TYPES, PHOTO_MAX_BYTES } from '@/src/auth/contracts';
import { ApiClientError } from '@/src/auth/errors';
import { accountApi } from '@/src/auth/runtime';

type PhotoContentType = typeof PHOTO_CONTENT_TYPES[number];

function contentTypeOf(asset: ImagePickerAsset): PhotoContentType {
  const mime = (asset.mimeType ?? 'image/jpeg').toLowerCase().replace('image/jpg', 'image/jpeg');
  const match = PHOTO_CONTENT_TYPES.find((type) => type === mime);
  if (!match) throw new Error('Format foto belum didukung. Pilih JPEG, PNG, WebP, atau HEIC.');
  return match;
}

export function sharedPhotoErrorMessage(error: unknown): string | undefined {
  if (!(error instanceof ApiClientError)) return undefined;
  if (error.kind === 'network') return 'Server tidak dapat dihubungi. Coba lagi.';
  if (error.status === 503) return 'Penyimpanan foto belum diaktifkan di server.';
  if (error.status === 409) return 'Galeri sudah penuh (maksimal 12 foto).';
  if (error.status === 403) return 'Peran kamu hanya bisa melihat foto motor ini.';
  return 'Foto belum dapat diproses. Coba lagi.';
}

export async function uploadSharedPhoto(motorcycleId: string, asset: ImagePickerAsset): Promise<void> {
  const contentType = contentTypeOf(asset);
  const blob = await (await fetch(asset.uri)).blob();
  const byteSize = blob.size;
  if (byteSize > PHOTO_MAX_BYTES) throw new Error('Ukuran foto maksimal 10 MB.');
  await accountApi.uploadPhoto(motorcycleId, blob, contentType);
}
