import React from 'react';
import { Image, StyleSheet, Platform, View } from 'react-native';

const DriverMarker = ({ coordinate, driverId }) => {
  if (Platform.OS === 'web') {
    // Return a dummy view or nothing on web since MapView is also stubbed
    return null;
  }

  const { Marker } = require('react-native-maps');

  return (
    <Marker coordinate={coordinate} anchor={{ x: 0.5, y: 0.5 }}>
      <Image 
        source={{ uri: 'https://cdn-icons-png.flaticon.com/512/3204/3204121.png' }} 
        style={styles.carIcon} 
        resizeMode="contain" 
      />
    </Marker>
  );
};

const styles = StyleSheet.create({
  carIcon: {
    width: 30,
    height: 30,
  }
});

export default DriverMarker;
