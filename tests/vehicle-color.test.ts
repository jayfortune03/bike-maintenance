import { describe, expect, it } from 'vitest';
import { MOTORCYCLE_COLORS } from '../src/data/motorcycle-colors';
import { suggestVehicleColor } from '../src/domain/vehicle-color';

type Rgb = readonly [number, number, number];
const SIZE = 40;

function photo(body: Rgb, around: Rgb, share = 0.5) {
  const pixels = new Uint8Array(SIZE * SIZE * 4);
  const lo = SIZE * (0.5 - share / 2);
  const hi = SIZE * (0.5 + share / 2);
  for (let y = 0; y < SIZE; y += 1) for (let x = 0; x < SIZE; x += 1) {
    const [r, g, b] = x >= lo && x < hi && y >= lo && y < hi ? body : around;
    pixels.set([r, g, b, 255], (y * SIZE + x) * 4);
  }
  return pixels;
}
const suggest = (pixels: Uint8Array) => suggestVehicleColor(pixels, SIZE, SIZE, MOTORCYCLE_COLORS)?.name;

describe('vehicle color from photo', () => {
  it('finds a painted body even when tires and shadows surround it', () => {
    expect(suggest(photo([205, 30, 35], [25, 25, 28]))).toBe('Merah');
    expect(suggest(photo([30, 80, 220], [25, 25, 28]))).toBe('Biru');
  });

  it('recognises neutral paint like silver, white and black', () => {
    expect(suggest(photo([150, 162, 178], [40, 40, 42], 0.7))).toBe('Silver');
    expect(suggest(photo([238, 236, 228], [90, 90, 92], 0.7))).toBe('Putih mutiara');
    expect(suggest(photo([38, 38, 42], [120, 120, 120], 0.7))).toBe('Hitam doff');
  });

  it('ignores a small colored detail on a neutral bike', () => {
    expect(suggest(photo([210, 30, 30], [150, 162, 178], 0.15))).toBe('Silver');
  });

  it('returns nothing for an empty image', () => {
    expect(suggestVehicleColor(new Uint8Array(), 0, 0, MOTORCYCLE_COLORS)).toBeUndefined();
  });
});
