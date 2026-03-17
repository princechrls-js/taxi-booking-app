import React, { useEffect, useRef } from 'react';
import { Platform } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import AuthNavigator from './AuthNavigator';
import RiderNavigator from './RiderNavigator';
import DriverNavigator from './DriverNavigator';
import useAuthStore from '../store/authStore';
import websocketService from '../services/websocketService';

const AppNavigator = () => {
  const token = useAuthStore((state) => state.token);
  const role = useAuthStore((state) => state.role);
  const notificationListener = useRef();
  const responseListener = useRef();

  useEffect(() => {
    if (token) {
      websocketService.connect(token);

      // Register for push notifications once authenticated (native only)
      if (Platform.OS !== 'web') {
        const { registerForPushNotificationsAsync, Notifications } = require('../services/notificationService');

        if (registerForPushNotificationsAsync) {
          registerForPushNotificationsAsync();
        }

        if (Notifications) {
          notificationListener.current = Notifications.addNotificationReceivedListener(notification => {
            console.log('Notification received:', notification);
          });

          responseListener.current = Notifications.addNotificationResponseReceivedListener(response => {
            console.log('Notification tapped:', response);
          });
        }
      }
    } else {
      websocketService.disconnect();
    }

    return () => {
      if (Platform.OS !== 'web') {
        try {
          const { Notifications } = require('../services/notificationService');
          if (Notifications) {
            if (notificationListener.current) {
              Notifications.removeNotificationSubscription(notificationListener.current);
            }
            if (responseListener.current) {
              Notifications.removeNotificationSubscription(responseListener.current);
            }
          }
        } catch (e) {
          // Silently ignore cleanup errors
        }
      }
    };
  }, [token]);

  return (
    <NavigationContainer>
      {!token ? (
        <AuthNavigator />
      ) : role === 'driver' ? (
        <DriverNavigator />
      ) : (
        <RiderNavigator />
      )}
    </NavigationContainer>
  );
};

export default AppNavigator;
