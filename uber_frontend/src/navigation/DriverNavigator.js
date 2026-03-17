import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import DriverHomeScreen from '../screens/driver/DriverHomeScreen';
import NavigationScreen from '../screens/driver/NavigationScreen';
import TripStartScreen from '../screens/driver/TripStartScreen';
import TripEndScreen from '../screens/driver/TripEndScreen';
import EarningsScreen from '../screens/driver/EarningsScreen';
import DriverHistoryScreen from '../screens/driver/DriverHistoryScreen';
import DriverProfileScreen from '../screens/driver/DriverProfileScreen';
import PickupConfirmationScreen from '../screens/driver/PickupConfirmationScreen';

const Stack = createNativeStackNavigator();

const DriverNavigator = () => {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="DriverHome" component={DriverHomeScreen} />
      <Stack.Screen name="Navigation" component={NavigationScreen} />
      <Stack.Screen name="TripStart" component={TripStartScreen} />
      <Stack.Screen name="TripEnd" component={TripEndScreen} />
      <Stack.Screen name="Earnings" component={EarningsScreen} />
      <Stack.Screen name="DriverHistory" component={DriverHistoryScreen} />
      <Stack.Screen name="DriverProfile" component={DriverProfileScreen} />
      <Stack.Screen name="PickupConfirmation" component={PickupConfirmationScreen} />
    </Stack.Navigator>
  );
};

export default DriverNavigator;
