import apiClient from './apiClient';

export const getFareEstimate = async (pickup, dropoff) => {
  const payload = {
    pickup_location: {
      latitude: parseFloat(pickup.latitude),
      longitude: parseFloat(pickup.longitude),
      address: pickup.address || 'Current Location',
    },
    dropoff_location: {
      latitude: parseFloat(dropoff.latitude),
      longitude: parseFloat(dropoff.longitude),
      address: dropoff.address || 'Destination',
    },
  };
  console.log("Estimating fare payload:", payload);
  const response = await apiClient.post('/ride/estimate', payload);
  return response.data;
};

export const requestRide = async (pickup, dropoff) => {
  const payload = {
    pickup_location: {
      latitude: parseFloat(pickup.latitude),
      longitude: parseFloat(pickup.longitude),
      address: pickup.address || 'Current Location',
    },
    dropoff_location: {
      latitude: parseFloat(dropoff.latitude),
      longitude: parseFloat(dropoff.longitude),
      address: dropoff.address || 'Destination',
    },
  };
  console.log("Requesting ride payload:", payload);
  const response = await apiClient.post('/ride/request', payload);
  return response.data;
};

export const acceptRide = async (rideId) => {
  const response = await apiClient.post(`/ride/accept/${rideId}`);
  return response.data;
};

export const arriveAtPickup = async (rideId) => {
  const response = await apiClient.post(`/ride/arrive/${rideId}`);
  return response.data;
};

export const startRide = async (rideId) => {
  const response = await apiClient.post(`/ride/start/${rideId}`);
  return response.data;
};

export const completeRide = async (rideId, actualDropoff, actualFare) => {
  const response = await apiClient.post(`/ride/complete/${rideId}`, {
    actual_dropoff_location: {
      latitude: parseFloat(actualDropoff.latitude),
      longitude: parseFloat(actualDropoff.longitude),
      address: actualDropoff.address || 'Drop Location',
    },
    actual_fare: actualFare,
  });
  return response.data;
};

export const cancelRide = async (rideId, reason = '') => {
  const response = await apiClient.post(`/ride/cancel/${rideId}`, { reason });
  return response.data;
};

export const getRideHistory = async () => {
  const response = await apiClient.get('/rider/history');
  return response.data;
};

export const getDriverHistory = async () => {
  const response = await apiClient.get('/ride/driver/history');
  return response.data;
};

export const getDriverEarnings = async () => {
  const response = await apiClient.get('/ride/driver/earnings');
  return response.data;
};

export const verifyOTP = async (rideId, otp) => {
  const response = await apiClient.post(`/ride/verify-otp/${rideId}`, { otp });
  return response.data;
};

export const rateRide = async (rideId, rating, review = '') => {
  const response = await apiClient.post(`/ride/rate/${rideId}`, { rating, review });
  return response.data;
};
