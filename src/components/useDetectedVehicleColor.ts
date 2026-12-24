import { useEffect, useState } from 'react';
import { Platform } from 'react-native';
import type { MotorcycleColor } from '@/src/data/motorcycle-colors';
import { detectVehicleColor } from '@/src/services/photo-color';

export type DetectedColor = { readonly detecting: boolean; readonly color?: MotorcycleColor };

export function useDetectedVehicleColor(photoUri?: string): DetectedColor {
  const [state, setState] = useState<DetectedColor>({ detecting: false });
  useEffect(() => {
    if (!photoUri || Platform.OS === 'web') {
      setState({ detecting: false });
      return;
    }
    let active = true;
    setState({ detecting: true });
    detectVehicleColor(photoUri)
      .then((color) => { if (active) setState({ detecting: false, color }); })
      .catch(() => { if (active) setState({ detecting: false }); });
    return () => { active = false; };
  }, [photoUri]);
  return state;
}
