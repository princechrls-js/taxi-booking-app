import React, { useEffect, useState, useRef, useMemo } from 'react';
import { View, StyleSheet, Text, TouchableOpacity, Modal, Platform } from 'react-native';
import BottomSheet from '../../components/BottomSheetWrapper';
import MapViewComponent from '../../components/MapViewComponent';
import useRideStore from '../../store/rideStore';
import websocketService from '../../services/websocketService';
import { cancelRide } from '../../api/rideApi';
import { COLORS, FONTS, SPACING, RADIUS } from '../../utils/constants';

const CANCEL_REASONS = [
  'Driver is too far away',
  'Changed my mind',
  'Booked by mistake',
  'Unable to contact driver',
  'Price is too high',
  'Other',
];

const showAlert = (title, msg) => {
  if (Platform.OS === 'web') window.alert(`${title}\n${msg}`);
  else { const { Alert } = require('react-native'); Alert.alert(title, msg); }
};

const DriverTrackingScreen = ({ navigation }) => {
  const { currentRide, clearRide } = useRideStore();
  const [driverLocation, setDriverLocation] = useState(null);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  
  const bottomSheetRef = useRef(null);
  const snapPoints = useMemo(() => ['30%', '45%'], []);

  useEffect(() => {
    const handleLocationUpdate = (data) => {
      if (data.driver_id === currentRide?.driver_id) {
        setDriverLocation({ latitude: data.latitude, longitude: data.longitude });
      }
    };

    const handleRideUpdate = (update) => {
      const rideId = update.ride_id || update.data?.id;
      const status = update.status;
      if (rideId === currentRide?.id || !rideId) {
        if (status === 'driver_arriving') {
          alert('Your Captain has arrived!');
        } else if (status === 'ride_started') {
          navigation.replace('TripOngoing');
        } else if (status === 'ride_completed') {
          navigation.replace('RideCompleted');
        }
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
        userLocation={currentRide?.pickup} 
        driverLocation={driverLocation} 
      />

      {/* Cancel button (replaces back button) */}
      <TouchableOpacity style={styles.cancelFloatBtn} onPress={() => setShowCancelModal(true)} activeOpacity={0.8}>
        <Text style={styles.cancelFloatText}>✕</Text>
      </TouchableOpacity>
      
      <BottomSheet ref={bottomSheetRef} index={0} snapPoints={snapPoints} backgroundStyle={styles.sheetBg}>
        <View style={styles.sheetContent}>
          {/* Status Banner */}
          <View style={styles.statusBanner}>
            <View style={styles.statusDot} />
            <Text style={styles.statusText}>Captain is on the way</Text>
          </View>

          {/* Driver Info Card */}
          <View style={styles.driverCard}>
            <View style={styles.driverAvatar}>
              <Text style={styles.avatarText}>🏍️</Text>
            </View>
            <View style={styles.driverInfo}>
              <Text style={styles.driverName}>{currentRide?.driver_name || 'Your Captain'}</Text>
              <Text style={styles.vehicleInfo}>{currentRide?.vehicle_number || 'Arriving soon'}</Text>
            </View>
            <View style={styles.etaBadge}>
              <Text style={styles.etaNumber}>3</Text>
              <Text style={styles.etaLabel}>MIN</Text>
            </View>
          </View>

          {/* Route Info */}
          <View style={styles.routeInfo}>
            <View style={styles.routeRow}>
              <View style={[styles.dot, { borderColor: COLORS.pickupGreen, backgroundColor: COLORS.successLight }]} />
              <Text style={styles.routeText} numberOfLines={1}>
                {currentRide?.pickup?.address || 'Pickup Location'}
              </Text>
            </View>
            <View style={styles.connector} />
            <View style={styles.routeRow}>
              <View style={[styles.dot, { borderColor: COLORS.dropoffRed, backgroundColor: COLORS.errorLight }]} />
              <Text style={styles.routeText} numberOfLines={1}>
                {currentRide?.dropoff?.address || 'Drop Location'}
              </Text>
            </View>
          </View>
        </View>
      </BottomSheet>

      {/* Cancel Reasons Modal */}
      <Modal visible={showCancelModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Why are you cancelling?</Text>
            <Text style={styles.modalSubtitle}>Please select a reason</Text>

            {CANCEL_REASONS.map((reason, index) => (
              <TouchableOpacity
                key={index}
                style={styles.reasonItem}
                onPress={async () => {
                  setCancelling(true);
                  try {
                    await cancelRide(currentRide.id, reason);
                    clearRide();
                    setShowCancelModal(false);
                    navigation.navigate('Home');
                  } catch (e) {
                    showAlert('Error', 'Failed to cancel ride.');
                  } finally {
                    setCancelling(false);
                  }
                }}
                disabled={cancelling}
                activeOpacity={0.7}
              >
                <Text style={styles.reasonText}>{reason}</Text>
                <Text style={styles.reasonArrow}>›</Text>
              </TouchableOpacity>
            ))}

            <TouchableOpacity
              style={styles.dismissBtn}
              onPress={() => setShowCancelModal(false)}
              disabled={cancelling}
            >
              <Text style={styles.dismissText}>Keep Waiting</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  cancelFloatBtn: {
    position: 'absolute', top: 50, left: 16, zIndex: 10,
    width: 44, height: 44, borderRadius: 22, backgroundColor: COLORS.errorLight,
    justifyContent: 'center', alignItems: 'center',
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.15, shadowRadius: 6, elevation: 5,
    borderWidth: 1, borderColor: COLORS.error,
  },
  cancelFloatText: { fontSize: 18, color: COLORS.error, fontWeight: '700' },
  sheetBg: { backgroundColor: COLORS.surface },
  sheetContent: { flex: 1, paddingHorizontal: SPACING.lg, paddingTop: SPACING.sm },
  statusBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.successLight,
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
    borderRadius: RADIUS.full,
    alignSelf: 'flex-start',
    marginBottom: SPACING.md,
  },
  statusDot: {
    width: 8, height: 8, borderRadius: 4,
    backgroundColor: COLORS.success, marginRight: SPACING.sm,
  },
  statusText: { ...FONTS.bodyBold, fontSize: 14, color: COLORS.success },
  driverCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surfaceAlt,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    marginBottom: SPACING.md,
  },
  driverAvatar: {
    width: 48, height: 48, borderRadius: 24,
    backgroundColor: COLORS.brand,
    justifyContent: 'center', alignItems: 'center',
    marginRight: SPACING.md,
  },
  avatarText: { fontSize: 24 },
  driverInfo: { flex: 1 },
  driverName: { ...FONTS.bodyBold },
  vehicleInfo: { ...FONTS.caption, marginTop: 2 },
  etaBadge: {
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.md,
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
    alignItems: 'center',
  },
  etaNumber: { ...FONTS.h2, color: COLORS.textWhite, fontSize: 20 },
  etaLabel: { ...FONTS.small, color: COLORS.textWhite, fontSize: 10, letterSpacing: 1 },
  routeInfo: {
    backgroundColor: COLORS.surfaceAlt,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
  },
  routeRow: { flexDirection: 'row', alignItems: 'center' },
  dot: { width: 12, height: 12, borderRadius: 6, borderWidth: 3, marginRight: SPACING.md },
  connector: { width: 2, height: 16, backgroundColor: COLORS.border, marginLeft: 5, marginVertical: 2 },
  routeText: { ...FONTS.body, fontSize: 14, flex: 1 },

  // Cancel Reasons Modal
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalContent: {
    backgroundColor: COLORS.surface,
    borderTopLeftRadius: RADIUS.xl, borderTopRightRadius: RADIUS.xl,
    padding: SPACING.xl, paddingBottom: SPACING.xxl,
  },
  modalTitle: { ...FONTS.h2, marginBottom: SPACING.xs },
  modalSubtitle: { ...FONTS.caption, marginBottom: SPACING.lg },
  reasonItem: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingVertical: SPACING.md, borderBottomWidth: 1, borderBottomColor: COLORS.divider,
  },
  reasonText: { ...FONTS.body, fontSize: 15, flex: 1 },
  reasonArrow: { fontSize: 22, color: COLORS.textLight },
  dismissBtn: {
    marginTop: SPACING.lg, paddingVertical: SPACING.md,
    borderRadius: RADIUS.md, backgroundColor: COLORS.surfaceAlt, alignItems: 'center',
  },
  dismissText: { ...FONTS.bodyBold, color: COLORS.brand },
});

export default DriverTrackingScreen;
