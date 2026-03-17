import React, { useRef, useMemo } from 'react';
import { View, StyleSheet, Text, Alert, Platform, TouchableOpacity } from 'react-native';
import BottomSheet from '../../components/BottomSheetWrapper';
import MapViewComponent from '../../components/MapViewComponent';
import RideCard from '../../components/RideCard';
import useRideStore from '../../store/rideStore';
import useDriverStore from '../../store/driverStore';
import { completeRide } from '../../api/rideApi';
import { COLORS, FONTS, SPACING, RADIUS } from '../../utils/constants';

const showAlert = (title, message) => {
  if (Platform.OS === 'web') {
    window.alert(`${title}\n${message}`);
  } else {
    Alert.alert(title, message);
  }
};

const TripEndScreen = ({ navigation }) => {
  const { currentRide, clearRide } = useRideStore();
  const location = useDriverStore((state) => state.location);
  const bottomSheetRef = useRef(null);
  const snapPoints = useMemo(() => ['32%', '45%'], []);

  const handleCompleteTrip = async () => {
    try {
      const dropoff = currentRide?.dropoff || { latitude: 0, longitude: 0, address: 'Unknown' };
      const fare = currentRide?.estimated_fare || 0;
      await completeRide(currentRide.id, dropoff, fare);
      showAlert("Trip Complete! 🎉", "Great job, Captain! Earnings added to your account.");
      clearRide();
      navigation.replace('DriverHome');
    } catch (error) { console.warn("Error completing trip", error); }
  };

  return (
    <View style={styles.container}>
      <MapViewComponent 
        userLocation={location} 
        dropoffLocation={currentRide?.dropoff}
      />

      {/* Back button */}
      <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()} activeOpacity={0.8}>
        <Text style={styles.backIcon}>←</Text>
      </TouchableOpacity>
      <BottomSheet ref={bottomSheetRef} index={0} snapPoints={snapPoints} backgroundStyle={{ backgroundColor: COLORS.surface }}>
        <View style={styles.sheetContent}>
          <View style={styles.statusBanner}>
            <View style={[styles.statusDot, { backgroundColor: COLORS.brand }]} />
            <Text style={[styles.statusText, { color: COLORS.textOnBrand }]}>Trip in Progress</Text>
          </View>
          <RideCard 
            pickup={currentRide?.pickup?.address} 
            dropoff={currentRide?.dropoff?.address} 
            fare={currentRide?.estimated_fare?.toFixed(0)}
            actionText="Complete Trip"
            onAction={handleCompleteTrip}
          />
        </View>
      </BottomSheet>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  backBtn: {
    position: 'absolute', top: 50, left: 16, zIndex: 10,
    width: 44, height: 44, borderRadius: 22, backgroundColor: '#fff',
    justifyContent: 'center', alignItems: 'center',
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.15, shadowRadius: 6, elevation: 5,
  },
  backIcon: { fontSize: 22, color: COLORS.text },
  sheetContent: { flex: 1, paddingHorizontal: SPACING.lg, paddingTop: SPACING.sm },
  statusBanner: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.brandLight,
    paddingVertical: SPACING.sm, paddingHorizontal: SPACING.md,
    borderRadius: RADIUS.full, alignSelf: 'flex-start', marginBottom: SPACING.md,
  },
  statusDot: { width: 8, height: 8, borderRadius: 4, marginRight: SPACING.sm },
  statusText: { ...FONTS.bodyBold, fontSize: 14 },
});

export default TripEndScreen;
