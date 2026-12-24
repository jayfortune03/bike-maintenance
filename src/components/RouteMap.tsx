import { useEffect, useRef } from 'react';
import { Platform, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Constants from 'expo-constants';
import MapView, { Marker, Polyline } from 'react-native-maps';
import { useTheme } from 'react-native-paper';
import type { RidePoint } from '@/src/domain/ride';
import { RouteSketch } from '@/src/components/RouteSketch';
import { RADII } from '@/src/theme/theme';

const EDGE_PADDING = { top: 48, right: 48, bottom: 48, left: 48 };
const hasMapProvider = Platform.OS !== 'android' || Boolean(Constants.expoConfig?.android?.config?.googleMaps?.apiKey);

type RouteMapProps = { readonly points: readonly RidePoint[]; readonly live?: boolean; readonly style?: StyleProp<ViewStyle> };

export function RouteMap({ points, live = false, style }: RouteMapProps) {
  const theme = useTheme();
  const map = useRef<MapView>(null);
  const coordinates = points.map(({ latitude, longitude }) => ({ latitude, longitude }));
  const last = coordinates.at(-1);

  useEffect(() => {
    if (!last) return;
    if (live) map.current?.animateCamera({ center: last, zoom: 16 }, { duration: 600 });
    else if (coordinates.length > 1) map.current?.fitToCoordinates(coordinates, { edgePadding: EDGE_PADDING, animated: false });
  }, [live, coordinates.length]);

  if (!hasMapProvider) return <RouteSketch points={points} style={style} />;

  return (
    <View style={[styles.frame, style]}>
      <MapView
        ref={map}
        style={StyleSheet.absoluteFill}
        showsUserLocation={live}
        showsMyLocationButton={false}
        showsCompass={false}
        toolbarEnabled={false}
        userInterfaceStyle={theme.dark ? 'dark' : 'light'}
        initialRegion={last ? { ...last, latitudeDelta: 0.01, longitudeDelta: 0.01 } : undefined}
        onMapReady={() => { if (!live && coordinates.length > 1) map.current?.fitToCoordinates(coordinates, { edgePadding: EDGE_PADDING, animated: false }); }}
      >
        {coordinates.length > 1 ? <Polyline coordinates={coordinates} strokeColor={theme.colors.primary} strokeWidth={5} lineCap="round" lineJoin="round" /> : null}
        {!live && coordinates[0] ? <Marker coordinate={coordinates[0]} title="Mulai" pinColor="green" /> : null}
        {!live && last && coordinates.length > 1 ? <Marker coordinate={last} title="Selesai" /> : null}
      </MapView>
    </View>
  );
}

const styles = StyleSheet.create({
  frame: { overflow: 'hidden', borderRadius: RADII.card },
});
