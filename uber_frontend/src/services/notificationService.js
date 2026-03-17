import { Platform } from 'react-native';
import apiClient from '../api/apiClient';

// For web, we simply mock the entire module to prevent bundler crashes
const isWeb = Platform.OS === 'web';

let Device;
let Notifications;

if (!isWeb) {
  Device = require('expo-device');
  Notifications = require('expo-notifications');

  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowAlert: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
}

export const registerForPushNotificationsAsync = async () => {
  if (isWeb) return null; // Notifications not supported on web out of the box

  let token;

  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('default', {
      name: 'default',
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#FF231F7C',
    });
  }

  if (Device.isDevice) {
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;
    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }
    if (finalStatus !== 'granted') {
      console.log('Failed to get push token for push notification!');
      return;
    }
    
    try {
      token = (await Notifications.getExpoPushTokenAsync({
        projectId: "your-project-id", // Update this in production
      })).data;
      console.log('Push token:', token);
      
      await apiClient.put('/auth/push-token', { push_token: token });
      
    } catch (e) {
      console.error('Error fetching push token', e);
    }
  } else {
    console.log('Must use physical device for Push Notifications');
  }

  return token;
};

// Export the native mock/object so components don't crash
export { Notifications };
