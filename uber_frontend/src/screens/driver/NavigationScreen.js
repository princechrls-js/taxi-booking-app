import React, { useRef, useMemo } from 'react';
import { View, StyleSheet, Text, TouchableOpacity } from 'react-native';
import BottomSheet from '../../components/BottomSheetWrapper';
import MapViewComponent from '../../components/MapViewComponent';
import RideCard from '../../components/RideCard';
import useRideStore from '../../store/rideStore';
import useDriverStore from '../../store/driverStore';
import { arriveAtPickup } from '../../api/rideApi';
import { COLORS, FONTS, SPACING, RADIUS } from '../../utils/constants';

const NavigationScreen = ({ navigation }) => {
  const currentRide = useRideStore((state) => state.currentRide);
  const location = useDriverStore((state) => state.location);
  
  const bottomSheetRef = useRef(null);
  const snapPoints = useMemo(() => ['30%', '45%'], []);

  const handleArrived = async () => { 
    try {
      await arriveAtPickup(currentRide.id);
    } catch (e) {
      console.warn("Failed to notify backend of arrival", e);
    }
    navigation.replace('PickupConfirmation'); 
  };

  return (
    <View style={styles.container}>
      <MapViewComponent userLocation={location} dropoffLocation={currentRide?.pickup} routeCoordinates={[location, currentRide?.pickup]} />

      {/* Back button */}
      <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()} activeOpacity={0.8}>
        <Text style={styles.backIcon}>←</Text>
      </TouchableOpacity>
      
      <BottomSheet ref={bottomSheetRef} index={0} snapPoints={snapPoints} backgroundStyle={styles.sheetBg}>
        <View style={styles.sheetContent}>
          <View style={styles.statusBanner}>
            <View style={styles.statusDot} />
            <Text style={styles.statusText}>Navigate to Pickup</Text>
          </View>
          <RideCard 
            pickup={currentRide?.pickup?.address}
            dropoff={currentRide?.dropoff?.address}
            actionText="Arrived at Pickup"
            onAction={handleArrived}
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
  sheetBg: { backgroundColor: COLORS.surface },
  sheetContent: { flex: 1, paddingHorizontal: SPACING.lg, paddingTop: SPACING.sm },
  statusBanner: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.brandLight,
    paddingVertical: SPACING.sm, paddingHorizontal: SPACING.md,
    borderRadius: RADIUS.full, alignSelf: 'flex-start', marginBottom: SPACING.md,
  },
  statusDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: COLORS.brand, marginRight: SPACING.sm },
  statusText: { ...FONTS.bodyBold, fontSize: 14, color: COLORS.textOnBrand },
});

export default NavigationScreen;
