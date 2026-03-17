import React, { useRef, useEffect } from 'react';
import { StyleSheet, View, Platform, Text } from 'react-native';
import { MAPTILER_API_KEY, COLORS } from '../utils/constants';

const WebMap = ({ userLocation, dropoffLocation, driverLocation }) => {
  const iframeRef = useRef(null);

  const lat = userLocation?.latitude || 12.9716;
  const lng = userLocation?.longitude || 77.5946;
  const zoom = 14;

  // Build marker params for the embed URL
  let markers = '';
  if (userLocation) {
    markers += `&marker=${userLocation.longitude},${userLocation.latitude},#00C853`;
  }
  if (dropoffLocation) {
    markers += `&marker=${dropoffLocation.longitude},${dropoffLocation.latitude},#FF3B30`;
  }
  if (driverLocation) {
    markers += `&marker=${driverLocation.longitude},${driverLocation.latitude},#000000`;
  }

  const mapUrl = `https://api.maptiler.com/maps/streets-v2/?key=${MAPTILER_API_KEY}#${zoom}/${lat}/${lng}`;

  return (
    <View style={[styles.container]}>
      <iframe
        ref={iframeRef}
        src={`https://api.maptiler.com/maps/streets-v2/?key=${MAPTILER_API_KEY}#${zoom}/${lat}/${lng}`}
        style={{
          width: '100%',
          height: '100%',
          border: 'none',
          position: 'absolute',
          top: 0,
          left: 0,
        }}
        title="Map"
        allow="geolocation"
      />
      {/* Overlay markers as simple circles since iframe doesn't support custom markers */}
      {userLocation && (
        <View style={[styles.markerOverlay, { bottom: '50%', left: '50%' }]}>
          <View style={[styles.mapMarker, { backgroundColor: COLORS.pickupGreen }]}>
            <Text style={styles.markerText}>📍</Text>
          </View>
        </View>
      )}
    </View>
  );
};

const MapViewComponent = ({ userLocation, dropoffLocation, driverLocation, routeCoordinates, children }) => {
  if (Platform.OS === 'web') {
    return (
      <View style={styles.container}>
        <WebMap
          userLocation={userLocation}
          dropoffLocation={dropoffLocation}
          driverLocation={driverLocation}
        />
        <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, pointerEvents: 'box-none' }}>
          {children}
        </View>
      </View>
    );
  }

  const MapView = require('react-native-maps').default;
  const { Marker, Polyline } = require('react-native-maps');

  const initialRegion = userLocation ? {
    latitude: userLocation.latitude,
    longitude: userLocation.longitude,
    latitudeDelta: 0.05,
    longitudeDelta: 0.05,
  } : {
    latitude: 37.78825,
    longitude: -122.4324,
    latitudeDelta: 0.0922,
    longitudeDelta: 0.0421,
  };

  return (
    <View style={styles.container}>
      <MapView 
        style={styles.map} 
        initialRegion={initialRegion}
        showsUserLocation={true}
      >
        {dropoffLocation && (
          <Marker 
            coordinate={dropoffLocation} 
            title="Dropoff"
            pinColor="red"
          />
        )}
        {driverLocation && (
          <Marker 
            coordinate={driverLocation} 
            title="Driver"
            pinColor="black"
          />
        )}
        {routeCoordinates && routeCoordinates.length > 0 && (
          <Polyline 
            coordinates={routeCoordinates} 
            strokeColor="#4285F4" 
            strokeWidth={5} 
          />
        )}
        {children}
      </MapView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  map: {
    ...StyleSheet.absoluteFillObject,
  },
  markerOverlay: {
    position: 'absolute',
    zIndex: 5,
    pointerEvents: 'none',
  },
  mapMarker: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  markerText: {
    fontSize: 16,
  },
});

export default MapViewComponent;
