import { Alert, Platform } from 'react-native';

export const handleApiError = (error, customMessage = null) => {
  let message = customMessage || 'Something went wrong. Please try again.';

  if (error.response) {
    const status = error.response.status;
    const errorData = error.response.data;

    console.error(`[API Error] ${status}:`, errorData);

    if (status === 400) {
      message = errorData.detail || errorData.message || 'Invalid request.';
    } else if (status === 401) {
      message = 'Session expired. Please log in again.';
    } else if (status === 403) {
      message = 'You do not have permission to perform this action.';
    } else if (status === 404) {
      message = 'The requested resource was not found.';
    } else if (status === 422) {
      message = 'Validation error. Please check your inputs.';
    } else if (status >= 500) {
      message = 'Server error. Our team is looking into it.';
    }
  } else if (error.request) {
    console.error('[API Error] Network error:', error.message);
    if (error.code === 'ECONNABORTED' || error.message.includes('timeout')) {
      message = 'Request timed out. Please check your internet connection and try again.';
    } else {
      message = 'Network error. Please check your connection.';
    }
  } else {
    console.error('[API Error] Request setup error:', error.message);
  }

  if (Platform.OS === 'web') {
    window.alert(`Error: ${message}`);
  } else {
    Alert.alert('Error', message);
  }
  
  return { error: true, message, details: error.response?.data };
};
