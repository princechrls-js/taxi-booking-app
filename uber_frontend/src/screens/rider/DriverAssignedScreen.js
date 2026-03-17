import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView, Modal, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import useRideStore from '../../store/rideStore';
import { cancelRide } from '../../api/rideApi';
import websocketService from '../../services/websocketService';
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

const DriverAssignedScreen = ({ navigation }) => {
  const { currentRide, clearRide } = useRideStore();
  const [eta, setEta] = useState('3 mins');
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [cancelling, setCancelling] = useState(false);

  const handleCancel = async (reason) => {
    if (!currentRide?.id) {
      clearRide();
      navigation.navigate('Home');
      return;
    }
    setCancelling(true);
    try {
      await cancelRide(currentRide.id, reason);
      clearRide();
      setShowCancelModal(false);
      navigation.navigate('Home');
    } catch (error) {
      showAlert('Error', 'Failed to cancel ride. Please try again.');
    } finally {
      setCancelling(false);
    }
  };

  useEffect(() => {
    const handleRideUpdate = (update) => {
      const rideId = update.ride_id || update.data?.id;
      const status = update.status;
      if (rideId === currentRide?.id || !rideId) {
        if (status === 'ride_started') {
          navigation.replace('TripOngoing');
        } else if (status === 'ride_completed') {
          navigation.replace('RideCompleted');
        }
      }
    };

    websocketService.onRideUpdate(handleRideUpdate);
    return () => websocketService.offRideUpdate(handleRideUpdate);
  }, [currentRide, navigation]);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Driver Assigned!</Text>
      </View>

      <View style={styles.card}>
        <View style={styles.driverInfo}>
          <View style={styles.avatar}>
            <Ionicons name="person" size={40} color={COLORS.textLight} />
          </View>
          <View style={styles.driverDetails}>
            <Text style={styles.driverName}>Captain assigned</Text>
            <View style={styles.ratingRow}>
              <Ionicons name="star" size={16} color="#f1c40f" />
              <Text style={styles.ratingText}>4.9</Text>
            </View>
          </View>
        </View>

        <View style={styles.divider} />

        <View style={styles.vehicleInfo}>
          <Text style={styles.vehicleModel}>Honda City</Text>
          <View style={styles.plateBadge}>
            <Text style={styles.plateText}>TN-4567</Text>
          </View>
        </View>

        <View style={styles.etaContainer}>
          <Ionicons name="time-outline" size={24} color={COLORS.brand} />
          <Text style={styles.etaText}>Arriving in {eta}</Text>
        </View>

        {/* OTP Display */}
        {currentRide?.ride_otp && (
          <View style={styles.otpCard}>
            <Text style={styles.otpLabel}>RIDE OTP</Text>
            <View style={styles.otpDigits}>
              {currentRide.ride_otp.split('').map((digit, i) => (
                <View key={i} style={styles.otpBox}>
                  <Text style={styles.otpDigit}>{digit}</Text>
                </View>
              ))}
            </View>
            <Text style={styles.otpHint}>Share this OTP with your driver to start the ride</Text>
          </View>
        )}
      </View>

      <View style={styles.actions}>
        <TouchableOpacity style={styles.contactBtn}>
          <Ionicons name="call" size={20} color="#fff" />
          <Text style={styles.contactText}>Call Driver</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.trackBtn}
          onPress={() => navigation.replace('DriverTracking')}
        >
          <Text style={styles.trackText}>Track on Map</Text>
          <Ionicons name="arrow-forward" size={20} color="#fff" />
        </TouchableOpacity>
      </View>

      {/* Cancel Ride Button */}
      <TouchableOpacity 
        style={styles.cancelRideBtn} 
        onPress={() => setShowCancelModal(true)}
        activeOpacity={0.85}
      >
        <Text style={styles.cancelRideText}>Cancel Ride</Text>
      </TouchableOpacity>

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
                onPress={() => handleCancel(reason)}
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
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    padding: SPACING.lg,
    justifyContent: 'center',
  },
  header: {
    alignItems: 'center',
    marginBottom: SPACING.xl,
  },
  title: {
    ...FONTS.h1,
    color: COLORS.brand,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.xl,
    padding: SPACING.xl,
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.1,
    shadowRadius: 24,
    elevation: 6,
    marginBottom: SPACING.xl,
  },
  driverInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  avatar: {
    width: 64, height: 64, borderRadius: 32,
    backgroundColor: COLORS.surfaceAlt,
    justifyContent: 'center', alignItems: 'center',
    marginRight: SPACING.md,
  },
  driverDetails: { flex: 1 },
  driverName: { ...FONTS.h3, marginBottom: 4 },
  ratingRow: { flexDirection: 'row', alignItems: 'center' },
  ratingText: { ...FONTS.bodyBold, marginLeft: 4, color: COLORS.textLight },
  divider: { height: 1, backgroundColor: COLORS.border, marginVertical: SPACING.md },
  vehicleInfo: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', marginBottom: SPACING.lg,
  },
  vehicleModel: { ...FONTS.h3 },
  plateBadge: {
    backgroundColor: COLORS.warningLight,
    paddingHorizontal: SPACING.md, paddingVertical: SPACING.xs,
    borderRadius: RADIUS.sm, borderWidth: 1, borderColor: '#e1b12c',
  },
  plateText: { ...FONTS.bodyBold, color: '#000' },
  etaContainer: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    backgroundColor: COLORS.brandLight,
    paddingVertical: SPACING.md, borderRadius: RADIUS.md,
  },
  etaText: { ...FONTS.h3, color: COLORS.brand, marginLeft: SPACING.sm },
  actions: {
    flexDirection: 'row', justifyContent: 'space-between',
    gap: SPACING.md, marginBottom: SPACING.md,
  },
  contactBtn: {
    flex: 1, backgroundColor: COLORS.success,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    paddingVertical: SPACING.md, borderRadius: RADIUS.lg,
  },
  contactText: { ...FONTS.button, marginLeft: SPACING.sm },
  trackBtn: {
    flex: 1.5, backgroundColor: COLORS.brand,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    paddingVertical: SPACING.md, borderRadius: RADIUS.lg,
  },
  trackText: { ...FONTS.button, marginRight: SPACING.sm },

  // OTP Display
  otpCard: {
    backgroundColor: '#FFF8E1',
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    alignItems: 'center',
    marginTop: SPACING.md,
    borderWidth: 1,
    borderColor: '#FFD54F',
  },
  otpLabel: {
    ...FONTS.small, fontSize: 11, letterSpacing: 2, fontWeight: '800',
    color: '#F57F17', marginBottom: SPACING.sm,
  },
  otpDigits: {
    flexDirection: 'row', gap: 8, marginBottom: SPACING.sm,
  },
  otpBox: {
    width: 44, height: 52, borderRadius: RADIUS.md,
    backgroundColor: '#fff', borderWidth: 2, borderColor: '#FFD54F',
    justifyContent: 'center', alignItems: 'center',
  },
  otpDigit: {
    fontSize: 24, fontWeight: '800', color: '#F57F17',
  },
  otpHint: {
    ...FONTS.caption, fontSize: 11, color: '#F57F17', textAlign: 'center',
  },

  // Cancel ride button
  cancelRideBtn: {
    alignItems: 'center',
    paddingVertical: SPACING.md,
  },
  cancelRideText: {
    ...FONTS.bodyBold,
    color: COLORS.error,
    fontSize: 15,
  },

  // Cancel Reasons Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: COLORS.surface,
    borderTopLeftRadius: RADIUS.xl,
    borderTopRightRadius: RADIUS.xl,
    padding: SPACING.xl,
    paddingBottom: SPACING.xxl,
  },
  modalTitle: { ...FONTS.h2, marginBottom: SPACING.xs },
  modalSubtitle: { ...FONTS.caption, marginBottom: SPACING.lg },
  reasonItem: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingVertical: SPACING.md,
    borderBottomWidth: 1, borderBottomColor: COLORS.divider,
  },
  reasonText: { ...FONTS.body, fontSize: 15, flex: 1 },
  reasonArrow: { fontSize: 22, color: COLORS.textLight },
  dismissBtn: {
    marginTop: SPACING.lg, paddingVertical: SPACING.md,
    borderRadius: RADIUS.md, backgroundColor: COLORS.surfaceAlt,
    alignItems: 'center',
  },
  dismissText: { ...FONTS.bodyBold, color: COLORS.brand },
});

export default DriverAssignedScreen;
