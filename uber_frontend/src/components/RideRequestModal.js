import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity, Animated } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, FONTS, SPACING, RADIUS } from '../utils/constants';

const RideRequestModal = ({ visible, request, onAccept, onReject }) => {
  const [countdown, setCountdown] = useState(15);

  useEffect(() => {
    let timer;
    if (visible && countdown > 0) {
      timer = setInterval(() => {
        setCountdown((prev) => prev - 1);
      }, 1000);
    } else if (countdown === 0 && visible) {
      onReject(); 
    }
    
    // Reset countdown when modal becomes visible again
    if (visible && countdown === 0) {
      setCountdown(15);
    }
    
    return () => clearInterval(timer);
  }, [visible, countdown, onReject]);

  if (!visible || !request) return null;

  return (
    <Modal visible={visible} transparent animationType="slide">
      <View style={styles.overlay}>
        <View style={styles.container}>
          
          <View style={styles.header}>
            <View style={styles.badgeContainer}>
              <Text style={styles.badgeText}>UberX</Text>
            </View>
            <View style={styles.timerRing}>
              <Text style={styles.timerText}>{countdown}</Text>
            </View>
          </View>
          
          <Text style={styles.fareText}>Rs {request.estimated_fare}</Text>
          <Text style={styles.subtext}>Estimated Fare</Text>

          <View style={styles.divider} />

          <View style={styles.locationContainer}>
            <View style={styles.locationRow}>
              <View style={[styles.dot, { backgroundColor: COLORS.brand }]} />
              <View style={styles.addressBox}>
                <Text style={styles.addressLabel}>PICKUP</Text>
                <Text style={styles.addressText} numberOfLines={2}>
                  {request.pickup?.address || request.pickup_address || 'Pickup location'}
                </Text>
              </View>
            </View>
            
            <View style={styles.connectingLine} />
            
            <View style={styles.locationRow}>
              <View style={[styles.dot, { backgroundColor: COLORS.error }]} />
              <View style={styles.addressBox}>
                <Text style={styles.addressLabel}>DROPOFF</Text>
                <Text style={styles.addressText} numberOfLines={2}>
                  {request.dropoff?.address || request.dropoff_address || 'Drop location'}
                </Text>
              </View>
            </View>
          </View>

          <View style={styles.actions}>
            <TouchableOpacity 
              style={[styles.actionBtn, styles.rejectBtn]} 
              onPress={onReject}
            >
              <Ionicons name="close" size={24} color={COLORS.error} />
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={[styles.actionBtn, styles.acceptBtn]} 
              onPress={onAccept}
            >
              <Text style={styles.acceptText}>Tap to Accept</Text>
            </TouchableOpacity>
          </View>
          
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'flex-end',
  },
  container: {
    backgroundColor: COLORS.surface,
    borderTopLeftRadius: RADIUS.xl,
    borderTopRightRadius: RADIUS.xl,
    padding: SPACING.xl,
    paddingBottom: SPACING.xxl,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  badgeContainer: {
    backgroundColor: COLORS.surfaceAlt,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.full,
  },
  badgeText: {
    ...FONTS.bodyBold,
  },
  timerRing: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 3,
    borderColor: COLORS.brandLight,
    justifyContent: 'center',
    alignItems: 'center',
  },
  timerText: {
    ...FONTS.h3,
    color: COLORS.brand,
  },
  fareText: {
    ...FONTS.h1,
    textAlign: 'center',
  },
  subtext: {
    ...FONTS.caption,
    textAlign: 'center',
    color: COLORS.textLight,
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: SPACING.lg,
  },
  locationContainer: {
    marginBottom: SPACING.xl,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  dot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginTop: 4,
  },
  addressBox: {
    marginLeft: SPACING.md,
    flex: 1,
  },
  addressLabel: {
    ...FONTS.small,
    color: COLORS.textLight,
    marginBottom: 2,
  },
  addressText: {
    ...FONTS.bodyBold,
  },
  connectingLine: {
    width: 2,
    height: 20,
    backgroundColor: COLORS.border,
    marginLeft: 5,
    marginVertical: 4,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: SPACING.md,
  },
  actionBtn: {
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
  },
  rejectBtn: {
    width: 60,
    backgroundColor: COLORS.errorLight,
    borderWidth: 1,
    borderColor: COLORS.error + '40',
  },
  acceptBtn: {
    flex: 1,
    backgroundColor: COLORS.brand,
  },
  acceptText: {
    ...FONTS.button,
  },
});

export default RideRequestModal;
