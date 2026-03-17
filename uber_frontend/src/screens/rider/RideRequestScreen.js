import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ActivityIndicator, TouchableOpacity, Modal, Platform } from 'react-native';
import websocketService from '../../services/websocketService';
import useRideStore from '../../store/rideStore';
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

const RideRequestScreen = ({ navigation }) => {
  const currentRide = useRideStore((state) => state.currentRide);
  const { setRideStatus, clearRide } = useRideStore();
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [cancelling, setCancelling] = useState(false);

  useEffect(() => {
    const handleUpdate = (update) => {
      const status = update.status;
      if (status === 'driver_assigned' || status === 'accepted') {
        // Update ride store with full data (includes ride_otp)
        const rideData = update.data || update;
        if (rideData && rideData.id) {
          useRideStore.getState().setRide(rideData);
        }
        setRideStatus('driver_assigned');
        navigation.replace('DriverAssigned');
      }
    };
    websocketService.onRideUpdate(handleUpdate);
    return () => websocketService.offRideUpdate(handleUpdate);
  }, [currentRide, navigation, setRideStatus]);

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

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <View style={styles.pulseRing}>
          <View style={styles.pulseInner}>
            <Text style={styles.searchIcon}>🔍</Text>
          </View>
        </View>
        
        <Text style={styles.title}>Finding your ride</Text>
        <Text style={styles.subtitle}>Looking for nearby drivers...</Text>
        
        <ActivityIndicator size="large" color={COLORS.brand} style={styles.spinner} />
        
        <View style={styles.tipsCard}>
          <Text style={styles.tipIcon}>💡</Text>
          <Text style={styles.tipText}>Hang tight! Your captain will be assigned shortly.</Text>
        </View>
      </View>

      {/* Cancel Button */}
      <TouchableOpacity 
        style={styles.cancelBtn} 
        onPress={() => setShowCancelModal(true)} 
        activeOpacity={0.85}
      >
        <Text style={styles.cancelBtnText}>Cancel Ride</Text>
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
              <Text style={styles.dismissText}>Keep Searching</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.background,
    padding: SPACING.lg,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.xl,
    padding: SPACING.xl,
    alignItems: 'center',
    width: '100%',
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.1,
    shadowRadius: 24,
    elevation: 6,
  },
  pulseRing: {
    width: 100, height: 100, borderRadius: 50,
    backgroundColor: COLORS.brandLight,
    justifyContent: 'center', alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  pulseInner: {
    width: 70, height: 70, borderRadius: 35,
    backgroundColor: COLORS.brand,
    justifyContent: 'center', alignItems: 'center',
  },
  searchIcon: { fontSize: 32 },
  title: { ...FONTS.h2, marginBottom: SPACING.xs },
  subtitle: { ...FONTS.caption, marginBottom: SPACING.lg },
  spinner: { marginBottom: SPACING.lg },
  tipsCard: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: COLORS.surfaceAlt, borderRadius: RADIUS.md,
    padding: SPACING.md, width: '100%',
  },
  tipIcon: { fontSize: 20, marginRight: SPACING.sm },
  tipText: { ...FONTS.caption, flex: 1 },

  // Cancel button
  cancelBtn: {
    marginTop: SPACING.xl,
    backgroundColor: COLORS.errorLight,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.xxl,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    borderColor: COLORS.error,
  },
  cancelBtnText: {
    ...FONTS.button,
    color: COLORS.error,
    fontSize: 16,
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
  modalTitle: {
    ...FONTS.h2,
    marginBottom: SPACING.xs,
  },
  modalSubtitle: {
    ...FONTS.caption,
    marginBottom: SPACING.lg,
  },
  reasonItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.divider,
  },
  reasonText: {
    ...FONTS.body,
    fontSize: 15,
    flex: 1,
  },
  reasonArrow: {
    fontSize: 22,
    color: COLORS.textLight,
  },
  dismissBtn: {
    marginTop: SPACING.lg,
    paddingVertical: SPACING.md,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.surfaceAlt,
    alignItems: 'center',
  },
  dismissText: {
    ...FONTS.bodyBold,
    color: COLORS.brand,
  },
});

export default RideRequestScreen;
