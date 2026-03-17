import apiClient from './apiClient';

export const registerDriver = async (profileData) => {
  const response = await apiClient.post('/driver/register', profileData);
  return response.data;
};

export const updateLocation = async (latitude, longitude) => {
  const response = await apiClient.post('/driver/location', { latitude, longitude });
  return response.data;
};

export const goOnline = async () => {
  const response = await apiClient.post('/driver/online');
  return response.data;
};

export const goOffline = async () => {
  const response = await apiClient.post('/driver/offline');
  return response.data;
};

export const getDriverHistory = async () => {
  const response = await apiClient.get('/driver/rides');
  return response.data;
};
