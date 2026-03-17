import * as Location from 'expo-location';
import { updateLocation } from '../api/driverApi';
import websocketService from './websocketService';

let locationInterval = null;

export const requestLocationPermissions = async () => {
  let { status } = await Location.requestForegroundPermissionsAsync();
  if (status !== 'granted') {
    alert('Permission to access location was denied');
    return false;
  }
  return true;
};

export const getCurrentLocation = async () => {
  const hasPermission = await requestLocationPermissions();
  if (!hasPermission) return null;

  try {
    let location = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
    return {
      latitude: location.coords.latitude,
      longitude: location.coords.longitude,
    };
  } catch (error) {
    console.warn("Error getting location: ", error);
    return null;
  }
};

export const startLocationTracking = async () => {
  const hasPermission = await requestLocationPermissions();
  if (!hasPermission) return false;

  console.log('[LocationService] Starting tracking interval');
  
  if (locationInterval) clearInterval(locationInterval); // Clear any existing

  // Run first update immediately
  await handleLocationUpdate();

  // Then post every 3 seconds
  locationInterval = setInterval(handleLocationUpdate, 3000);
  return true;
};

export const stopLocationTracking = () => {
  console.log('[LocationService] Stopping tracking interval');
  if (locationInterval) {
    clearInterval(locationInterval);
    locationInterval = null;
  }
};

const handleLocationUpdate = async () => {
  const loc = await getCurrentLocation();
  if (loc) {
    try {
      // Attempt REST API update
      await updateLocation(loc.latitude, loc.longitude);
      // Attempt WebSocket update 
      websocketService.emitDriverLocation(loc.latitude, loc.longitude);
    } catch (e) {
      console.warn('[LocationService] Failed to sync driver location:', e.message);
    }
  }
};
