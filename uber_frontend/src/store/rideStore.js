import { create } from 'zustand';

const useRideStore = create((set) => ({
  currentRide: null,
  rideStatus: 'idle', // idle, requested, accepted, in_progress, completed
  fareEstimate: null,
  setRide: (ride) => {
    // Normalize backend field names (pickup/dropoff → pickup_location/dropoff_location)
    const normalized = ride ? {
      ...ride,
      pickup_location: ride.pickup_location || ride.pickup,
      dropoff_location: ride.dropoff_location || ride.dropoff,
    } : null;
    return set({ currentRide: normalized, rideStatus: ride?.status || 'idle' });
  },
  setRideStatus: (status) => set({ rideStatus: status }),
  setFareEstimate: (fare) => set({ fareEstimate: fare }),
  clearRide: () => set({ currentRide: null, rideStatus: 'idle', fareEstimate: null }),
}));

export default useRideStore;
