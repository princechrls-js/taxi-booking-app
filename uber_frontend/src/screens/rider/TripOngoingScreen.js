import React, { useEffect, useState, useRef, useMemo } from 'react';
import { View, StyleSheet, Text, TouchableOpacity } from 'react-native';
import BottomSheet from '../../components/BottomSheetWrapper';
import MapViewComponent from '../../components/MapViewComponent';
import useRideStore from '../../store/rideStore';
import websocketService from '../../services/websocketService';
import { COLORS, FONTS, SPACING, RADIUS } from '../../utils/constants';

const TripOngoingScreen = ({ navigation }) => {
  const currentRide = useRideStore((state) => state.currentRide);
  const [driverLocation, setDriverLocation] = useState(null);
  
  const bottomSheetRef = useRef(null);
  const snapPoints = useMemo(() => ['25%', '35%'], []);

  useEffect(() => {
    const handleLocationUpdate = (data) => {
      if (data.driver_id === currentRide?.driver_id) {
        setDriverLocation({ latitude: data.latitude, longitude: data.longitude });
      }
    };

    const handleRideUpdate = (update) => {
      const rideId = update.ride_id || update.data?.id;
      const status = update.status;
      if ((rideId === currentRide?.id || !rideId) && status === 'ride_completed') {
        navigation.replace('RideCompleted');
      }
    };

    websocketService.onDriverLocationUpdate(handleLocationUpdate);
    websocketService.onRideUpdate(handleRideUpdate);

    return () => {
      websocketService.offDriverLocationUpdate(handleLocationUpdate);
      websocketService.offRideUpdate(handleRideUpdate);
    };
  }, [currentRide]);

  return (
    <View style={styles.container}>
      <MapViewComponent 
        userLocation={driverLocation || currentRide?.pickup} 
        dropoffLocation={currentRide?.dropoff} 
      />

      {/* Back button */}
      <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()} activeOpacity={0.8}>
        <Text style={styles.backIcon}>←</Text>
      </TouchableOpacity>
      
      <BottomSheet ref={bottomSheetRef} index={0} snapPoints={snapPoints} backgroundStyle={styles.sheetBg}>
        <View style={styles.sheetContent}>
          {/* Status Banner */}
          <View style={styles.statusBanner}>
            <View style={styles.statusDot} />
            <Text style={styles.statusText}>On the way to destination</Text>
          </View>

          {/* Route Info */}
          <View style={styles.routeInfo}>
            <View style={styles.routeRow}>
              <View style={[styles.dot, { borderColor: COLORS.dropoffRed, backgroundColor: COLORS.errorLight }]} />
              <Text style={styles.routeText} numberOfLines={1}>
                {currentRide?.dropoff?.address || 'Drop Location'}
              </Text>
            </View>
            <View style={styles.etaBadge}>
              <Text style={styles.etaNumber}>12</Text>
              <Text style={styles.etaLabel}>MIN ETA</Text>
            </View>
          </View>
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
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.brandLight,
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
    borderRadius: RADIUS.full,
    alignSelf: 'flex-start',
    marginBottom: SPACING.md,
  },
  statusDot: {
    width: 8, height: 8, borderRadius: 4,
    backgroundColor: COLORS.brand, marginRight: SPACING.sm,
  },
  statusText: { ...FONTS.bodyBold, fontSize: 14, color: COLORS.textOnBrand },
  routeInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.surfaceAlt,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
  },
  routeRow: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  dot: { width: 12, height: 12, borderRadius: 6, borderWidth: 3, marginRight: SPACING.md },
  routeText: { ...FONTS.bodyBold, fontSize: 16, flex: 1 },
  etaBadge: {
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.md,
    paddingVertical: SPACING.xs,
    paddingHorizontal: SPACING.sm,
    alignItems: 'center',
    marginLeft: SPACING.md,
  },
  etaNumber: { ...FONTS.h3, color: COLORS.textWhite },
  etaLabel: { ...FONTS.small, color: COLORS.textWhite, fontSize: 9, letterSpacing: 1 },
});

export default TripOngoingScreen;
