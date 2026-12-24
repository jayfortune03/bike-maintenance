import type { PropsWithChildren } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Line, Path } from 'react-native-svg';

const START_DEGREES = 135;
const SWEEP_DEGREES = 270;
const TICKS = 10;

type GaugeProps = PropsWithChildren<{
  readonly fraction: number;
  readonly size: number;
  readonly color: string;
  readonly trackColor: string;
  readonly tickColor: string;
  readonly accessibilityLabel: string;
}>;

function polar(center: number, radius: number, degrees: number) {
  const radians = (degrees * Math.PI) / 180;
  return { x: center + radius * Math.cos(radians), y: center + radius * Math.sin(radians) };
}

function arc(center: number, radius: number, from: number, to: number) {
  const start = polar(center, radius, from);
  const end = polar(center, radius, to);
  return `M ${start.x} ${start.y} A ${radius} ${radius} 0 ${to - from > 180 ? 1 : 0} 1 ${end.x} ${end.y}`;
}

export function Gauge({ fraction, size, color, trackColor, tickColor, accessibilityLabel, children }: GaugeProps) {
  const clamped = Math.min(1, Math.max(0, fraction));
  const stroke = Math.max(6, size * 0.075);
  const center = size / 2;
  const radius = center - stroke;
  const end = START_DEGREES + SWEEP_DEGREES * clamped;

  return (
    <View accessible accessibilityRole="progressbar" accessibilityLabel={accessibilityLabel} accessibilityValue={{ min: 0, max: 100, now: Math.round(clamped * 100) }} style={{ width: size, height: size }}>
      <Svg width={size} height={size}>
        <Path d={arc(center, radius, START_DEGREES, START_DEGREES + SWEEP_DEGREES)} stroke={trackColor} strokeWidth={stroke} strokeLinecap="round" fill="none" />
        {clamped > 0 ? <Path d={arc(center, radius, START_DEGREES, Math.max(end, START_DEGREES + 1))} stroke={color} strokeWidth={stroke} strokeLinecap="round" fill="none" /> : null}
        {Array.from({ length: TICKS + 1 }, (_, index) => {
          const degrees = START_DEGREES + (SWEEP_DEGREES / TICKS) * index;
          const outer = polar(center, radius - stroke, degrees);
          const inner = polar(center, radius - stroke - (index % 5 === 0 ? 8 : 4), degrees);
          return <Line key={index} x1={outer.x} y1={outer.y} x2={inner.x} y2={inner.y} stroke={tickColor} strokeWidth={1.5} strokeLinecap="round" />;
        })}
      </Svg>
      <View pointerEvents="none" style={styles.center}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  center: { ...StyleSheet.absoluteFillObject, alignItems: 'center', justifyContent: 'center' },
});
