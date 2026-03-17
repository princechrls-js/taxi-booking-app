import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import HomeScreen from '../screens/rider/HomeScreen';
import SearchDestinationScreen from '../screens/rider/SearchDestinationScreen';
import FareEstimateScreen from '../screens/rider/FareEstimateScreen';
import RideRequestScreen from '../screens/rider/RideRequestScreen';
import DriverTrackingScreen from '../screens/rider/DriverTrackingScreen';
import TripOngoingScreen from '../screens/rider/TripOngoingScreen';
import RideCompletedScreen from '../screens/rider/RideCompletedScreen';
import RideHistoryScreen from '../screens/rider/RideHistoryScreen';
import RiderProfileScreen from '../screens/rider/RiderProfileScreen';
import PaymentMethodsScreen from '../screens/rider/PaymentMethodsScreen';
import RateDriverScreen from '../screens/rider/RateDriverScreen';
import DriverAssignedScreen from '../screens/rider/DriverAssignedScreen';

const Stack = createNativeStackNavigator();

const RiderNavigator = () => {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Home" component={HomeScreen} />
      <Stack.Screen name="SearchDestination" component={SearchDestinationScreen} />
      <Stack.Screen name="FareEstimate" component={FareEstimateScreen} />
      <Stack.Screen name="RideRequest" component={RideRequestScreen} />
      <Stack.Screen name="DriverAssigned" component={DriverAssignedScreen} />
      <Stack.Screen name="DriverTracking" component={DriverTrackingScreen} />
      <Stack.Screen name="TripOngoing" component={TripOngoingScreen} />
      <Stack.Screen name="RideCompleted" component={RideCompletedScreen} />
      <Stack.Screen name="RideHistory" component={RideHistoryScreen} />
      <Stack.Screen name="Profile" component={RiderProfileScreen} />
      <Stack.Screen name="PaymentMethods" component={PaymentMethodsScreen} />
      <Stack.Screen name="RateDriver" component={RateDriverScreen} />
    </Stack.Navigator>
  );
};

export default RiderNavigator;
