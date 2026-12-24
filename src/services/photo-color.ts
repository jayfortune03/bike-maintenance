import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import { decode } from 'jpeg-js';
import { MOTORCYCLE_COLORS, type MotorcycleColor } from '@/src/data/motorcycle-colors';
import { suggestVehicleColor } from '@/src/domain/vehicle-color';

const SAMPLE_WIDTH = 48;

export async function detectVehicleColor(uri: string): Promise<MotorcycleColor | undefined> {
  const image = await ImageManipulator.manipulate(uri).resize({ width: SAMPLE_WIDTH }).renderAsync();
  const { base64 } = await image.saveAsync({ base64: true, format: SaveFormat.JPEG, compress: 1 });
  if (!base64) return undefined;
  const bytes = Uint8Array.from(atob(base64), (char) => char.charCodeAt(0));
  const { data, width, height } = decode(bytes, { useTArray: true, formatAsRGBA: true });
  return suggestVehicleColor(data, width, height, MOTORCYCLE_COLORS);
}
