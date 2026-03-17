import apiClient from './apiClient';

export const createPaymentIntent = async (rideId, amount, paymentMethod = 'card') => {
  const response = await apiClient.post('/payment/create-intent', {
    ride_id: rideId,
    amount,
    payment_method: paymentMethod,
  });
  return response.data;
};

export const confirmPayment = async (paymentIntentId) => {
  const response = await apiClient.post(`/payment/confirm/${paymentIntentId}`);
  return response.data;
};

export const processPayment = async (rideId, amount, paymentMethod = 'cash') => {
  const response = await apiClient.post('/payment/process', {
    ride_id: rideId,
    amount,
    payment_method: paymentMethod,
  });
  return response.data;
};
