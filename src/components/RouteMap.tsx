import { useMemo } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { Camera, GeoJSONSource, Layer, Map, NativeUserLocation, type LngLat, type LngLatBounds } from '@maplibre/maplibre-react-native';
import { useTheme } from 'react-native-paper';
import type { RidePoint } from '@/src/domain/ride';
import { RADII, maintenanceStatusColors } from '@/src/theme/theme';

// OpenFreeMap: free OpenStreetMap vector tiles, no API key or billing account.
const MAP_STYLES = { dark: 'https://tiles.openfreemap.org/styles/dark', light: 'https://tiles.openfreemap.org/styles/positron' } as const;
const EDGE_PADDING = { top: 48, right: 48, bottom: 48, left: 48 };

type RouteMapProps = { readonly points: readonly RidePoint[]; readonly live?: boolean; readonly style?: StyleProp<ViewStyle> };

function boundsOf(coordinates: readonly LngLat[]): LngLatBounds {
  const lngs = coordinates.map(([lng]) => lng);
  const lats = coordinates.map(([, lat]) => lat);
  return [Math.min(...lngs), Math.min(...lats), Math.max(...lngs), Math.max(...lats)];
}

export function RouteMap({ points, live = false, style }: RouteMapProps) {
  const theme = useTheme();
  const status = maintenanceStatusColors(theme.dark);
  const coordinates = useMemo(() => points.map(({ latitude, longitude }): LngLat => [longitude, latitude]), [points]);
  const first = coordinates[0];
  const last = coordinates.at(-1);
  const hasRoute = coordinates.length > 1;
  const route = useMemo<GeoJSON.Feature>(() => ({ type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: [...coordinates] } }), [coordinates]);
  const ends = useMemo<GeoJSON.FeatureCollection>(() => ({
    type: 'FeatureCollection',
    features: first && last ? [
      { type: 'Feature', properties: { kind: 'start' }, geometry: { type: 'Point', coordinates: first } },
      { type: 'Feature', properties: { kind: 'end' }, geometry: { type: 'Point', coordinates: last } },
    ] : [],
  }), [first, last]);

  return (
    <View style={[styles.frame, { backgroundColor: theme.colors.surfaceVariant }, style]}>
      <Map
        style={StyleSheet.absoluteFill}
        mapStyle={theme.dark ? MAP_STYLES.dark : MAP_STYLES.light}
        androidView="texture"
        logo={false}
        compass={false}
        touchRotate={false}
        touchPitch={false}
      >
        {live
          ? <Camera trackUserLocation="default" zoom={16} />
          : hasRoute
            ? <Camera bounds={boundsOf(coordinates)} padding={EDGE_PADDING} duration={0} />
            : last ? <Camera center={last} zoom={15} duration={0} /> : null}
        {live ? <NativeUserLocation /> : null}
        {hasRoute ? (
          <GeoJSONSource id="route" data={route}>
            <Layer id="route-line" type="line" layout={{ 'line-cap': 'round', 'line-join': 'round' }} paint={{ 'line-color': theme.colors.primary, 'line-width': 5 }} />
          </GeoJSONSource>
        ) : null}
        {!live && hasRoute ? (
          <GeoJSONSource id="route-ends" data={ends}>
            <Layer
              id="route-ends"
              type="circle"
              paint={{
                'circle-radius': 7,
                'circle-color': ['match', ['get', 'kind'], 'start', status.good, theme.colors.primary],
                'circle-stroke-width': 3,
                'circle-stroke-color': theme.colors.background,
              }}
            />
          </GeoJSONSource>
        ) : null}
      </Map>
    </View>
  );
}

const styles = StyleSheet.create({
  frame: { overflow: 'hidden', borderRadius: RADII.card },
});
