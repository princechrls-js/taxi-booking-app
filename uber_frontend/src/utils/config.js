import { Platform } from 'react-native';

export const API_BASE_URL = Platform.OS === 'android'
  ? 'http://10.0.2.2:8000/api/v1'
  : 'http://localhost:8000/api/v1';

export const WEBSOCKET_URL = Platform.OS === 'android'
  ? 'ws://10.0.2.2:8000/ws'
  : 'ws://localhost:8000/ws';

export const MAPTILER_API_KEY = "DplgfLL4xIsOtXVyXE08";
