import type { MotorcycleType } from './types';

export const VEHICLE_TYPE_LABELS: Record<MotorcycleType, string> = {
  scooter: 'Skuter',
  cub: 'Bebek',
  manual: 'Motor manual',
  sport: 'Motor sport',
  car: 'Mobil',
  other: 'Lainnya',
};

export function vehicleIcon(type: MotorcycleType): 'car-side' | 'motorbike' {
  return type === 'car' ? 'car-side' : 'motorbike';
}
