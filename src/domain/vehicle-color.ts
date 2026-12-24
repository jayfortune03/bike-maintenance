type Lab = readonly [number, number, number];

const linear = (channel: number) => {
  const c = channel / 255;
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
};
const pivot = (t: number) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);

function toLab(r: number, g: number, b: number): Lab {
  const [lr, lg, lb] = [linear(r), linear(g), linear(b)];
  const x = pivot((lr * 0.4124 + lg * 0.3576 + lb * 0.1805) / 0.95047);
  const y = pivot(lr * 0.2126 + lg * 0.7152 + lb * 0.0722);
  const z = pivot((lr * 0.0193 + lg * 0.1192 + lb * 0.9505) / 1.08883);
  return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
}

function hexToLab(hex: string): Lab {
  const value = Number.parseInt(hex.slice(1), 16);
  return toLab((value >> 16) & 255, (value >> 8) & 255, value & 255);
}

const distance = (a: Lab, b: Lab) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const chroma = (lab: Lab) => Math.hypot(lab[1], lab[2]);

const CHROMATIC = 15;
const MIN_CHROMATIC_SHARE = 0.12;
const CENTER_RADIUS = 0.42;

// Votes each pixel toward its nearest palette color in CIELAB, weighting the photo center where the vehicle
// usually sits. Tires, seats and shadows are always dark, so a painted (chromatic) color wins once it covers
// a meaningful share of the center; otherwise the strongest neutral (black, silver, white...) is returned.
export function suggestVehicleColor<T extends { readonly value: string }>(rgba: ArrayLike<number>, width: number, height: number, palette: readonly T[]): T | undefined {
  const swatches = palette.map((color) => {
    const lab = hexToLab(color.value);
    return { color, lab, chromatic: chroma(lab) > CHROMATIC, votes: 0 };
  });
  if (!swatches.length) return undefined;
  let total = 0;
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const dx = ((x + 0.5) / width - 0.5) / CENTER_RADIUS;
      const dy = ((y + 0.5) / height - 0.5) / CENTER_RADIUS;
      const falloff = dx * dx + dy * dy;
      if (falloff > 1) continue;
      const index = (y * width + x) * 4;
      const lab = toLab(rgba[index]!, rgba[index + 1]!, rgba[index + 2]!);
      if (lab[0] > 97) continue;
      let nearest = swatches[0]!;
      for (const swatch of swatches) if (distance(lab, swatch.lab) < distance(lab, nearest.lab)) nearest = swatch;
      const weight = 1 - falloff * 0.6;
      nearest.votes += weight;
      total += weight;
    }
  }
  if (!total) return undefined;
  const best = (chromatic: boolean) => swatches.filter((swatch) => swatch.chromatic === chromatic).sort((a, b) => b.votes - a.votes)[0];
  const painted = best(true);
  if (painted && painted.votes / total >= MIN_CHROMATIC_SHARE) return painted.color;
  const neutral = best(false);
  return neutral?.votes ? neutral.color : painted?.color;
}
