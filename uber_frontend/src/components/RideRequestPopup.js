import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Modal, Animated } from 'react-native';
import { COLORS, FONTS, SPACING, RADIUS } from '../utils/constants';

const RideRequestPopup = ({ visible, requestDetails, onAccept, onReject }) => {
  if (!requestDetails) return null;

  return (
    <Modal visible={visible} transparent animationType="slide">
      <View style={styles.overlay}>
        <View style={styles.popup}>
          {/* Header with pulsing indicator */}
          <View style={styles.header}>
            <View style={styles.pulseRing}>
              <Text style={styles.pulseIcon}>🔔</Text>
            </View>
            <Text style={styles.title}>New Ride Request!</Text>
            <Text style={styles.subtitle}>A rider needs a ride nearby</Text>
          </View>

          {/* Route Info */}
          <View style={styles.routeContainer}>
            <View style={styles.routeRow}>
              <View style={[styles.dot, { borderColor: COLORS.pickupGreen, backgroundColor: COLORS.successLight }]} />
              <View style={styles.routeInfo}>
                <Text style={styles.routeLabel}>PICKUP</Text>
                <Text style={styles.routeText} numberOfLines={1}>{requestDetails.pickup}</Text>
              </View>
            </View>
            <View style={styles.connector} />
            <View style={styles.routeRow}>
              <View style={[styles.dot, { borderColor: COLORS.dropoffRed, backgroundColor: COLORS.errorLight }]} />
              <View style={styles.routeInfo}>
                <Text style={styles.routeLabel}>DROP</Text>
                <Text style={styles.routeText} numberOfLines={1}>{requestDetails.dropoff}</Text>
              </View>
            </View>
          </View>

          {/* Fare Badge */}
          <View style={styles.fareBadge}>
            <Text style={styles.fareLabel}>Estimated Earnings</Text>
            <Text style={styles.fareAmount}>₹{requestDetails.estimated_fare || requestDetails.fare || 0}</Text>
          </View>

          {/* Action Buttons */}
          <View style={styles.actionRow}>
            <TouchableOpacity style={styles.rejectBtn} onPress={onReject} activeOpacity={0.8}>
              <Text style={styles.rejectText}>✕ Decline</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.acceptBtn} onPress={onAccept} activeOpacity={0.85}>
              <Text style={styles.acceptText}>✓ Accept</Text>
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
    backgroundColor: COLORS.overlay,
    justifyContent: 'flex-end',
  },
  popup: {
    backgroundColor: COLORS.surface,
    borderTopLeftRadius: RADIUS.xl,
    borderTopRightRadius: RADIUS.xl,
    padding: SPACING.lg,
    paddingBottom: SPACING.xl,
  },
  header: {
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  pulseRing: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: COLORS.brandLight,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  pulseIcon: {
    fontSize: 28,
  },
  title: {
    ...FONTS.h2,
    marginBottom: 4,
  },
  subtitle: {
    ...FONTS.caption,
  },
  routeContainer: {
    backgroundColor: COLORS.background,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    marginBottom: SPACING.md,
  },
  routeRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dot: {
    width: 14,
    height: 14,
    borderRadius: 7,
    borderWidth: 3,
    marginRight: SPACING.md,
  },
  connector: {
    width: 2,
    height: 20,
    backgroundColor: COLORS.border,
    marginLeft: 6,
    marginVertical: 2,
  },
  routeInfo: {
    flex: 1,
  },
  routeLabel: {
    ...FONTS.small,
    fontSize: 10,
    letterSpacing: 1,
  },
  routeText: {
    ...FONTS.bodyBold,
    fontSize: 14,
  },
  fareBadge: {
    backgroundColor: COLORS.brandLight,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    alignItems: 'center',
    marginBottom: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.brand,
  },
  fareLabel: {
    ...FONTS.caption,
    marginBottom: 4,
  },
  fareAmount: {
    ...FONTS.price,
    color: COLORS.textOnBrand,
    fontSize: 28,
  },
  actionRow: {
    flexDirection: 'row',
    gap: SPACING.md,
  },
  rejectBtn: {
    flex: 1,
    backgroundColor: COLORS.errorLight,
    paddingVertical: SPACING.md,
    borderRadius: RADIUS.md,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.error,
  },
  rejectText: {
    ...FONTS.button,
    color: COLORS.error,
  },
  acceptBtn: {
    flex: 2,
    backgroundColor: COLORS.brand,
    paddingVertical: SPACING.md,
    borderRadius: RADIUS.md,
    alignItems: 'center',
    shadowColor: COLORS.brand,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  acceptText: {
    ...FONTS.button,
    color: COLORS.textOnBrand,
  },
});

export default RideRequestPopup;
