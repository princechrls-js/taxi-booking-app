import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { COLORS, FONTS, SPACING, RADIUS } from '../utils/constants';

const RideCard = ({ pickup, dropoff, fare, onAction, actionText, eta, vehicleType }) => {
  return (
    <View style={styles.card}>
      {/* Route Timeline */}
      <View style={styles.routeContainer}>
        {/* Pickup */}
        <View style={styles.routeRow}>
          <View style={styles.timelineCol}>
            <View style={[styles.dot, styles.pickupDot]} />
            <View style={styles.dottedLine} />
          </View>
          <View style={styles.routeInfo}>
            <Text style={styles.routeLabel}>PICKUP</Text>
            <Text style={styles.routeText} numberOfLines={1}>{pickup || 'Current Location'}</Text>
          </View>
        </View>

        {/* Dropoff */}
        <View style={styles.routeRow}>
          <View style={styles.timelineCol}>
            <View style={[styles.dot, styles.dropoffDot]} />
          </View>
          <View style={styles.routeInfo}>
            <Text style={styles.routeLabel}>DROP</Text>
            <Text style={styles.routeText} numberOfLines={1}>{dropoff || 'Destination'}</Text>
          </View>
        </View>
      </View>

      {/* Fare & ETA Row */}
      {(fare || eta) && (
        <View style={styles.infoRow}>
          {fare && (
            <View style={styles.infoBlock}>
              <Text style={styles.infoLabel}>Fare</Text>
              <Text style={styles.fareAmount}>₹{fare}</Text>
            </View>
          )}
          {eta && (
            <View style={[styles.infoBlock, styles.infoBlockRight]}>
              <Text style={styles.infoLabel}>ETA</Text>
              <Text style={styles.etaText}>{eta}</Text>
            </View>
          )}
          {vehicleType && (
            <View style={[styles.infoBlock, styles.infoBlockRight]}>
              <Text style={styles.infoLabel}>Ride</Text>
              <Text style={styles.etaText}>{vehicleType}</Text>
            </View>
          )}
        </View>
      )}

      {/* Action Button */}
      {actionText && (
        <TouchableOpacity style={styles.actionButton} onPress={onAction} activeOpacity={0.85}>
          <Text style={styles.actionButtonText}>{actionText}</Text>
        </TouchableOpacity>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
  },
  routeContainer: {
    marginBottom: SPACING.md,
  },
  routeRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  timelineCol: {
    alignItems: 'center',
    width: 24,
    marginRight: SPACING.md,
  },
  dot: {
    width: 14,
    height: 14,
    borderRadius: 7,
    borderWidth: 3,
  },
  pickupDot: {
    borderColor: COLORS.pickupGreen,
    backgroundColor: COLORS.successLight,
  },
  dropoffDot: {
    borderColor: COLORS.dropoffRed,
    backgroundColor: COLORS.errorLight,
  },
  dottedLine: {
    width: 2,
    height: 28,
    borderLeftWidth: 2,
    borderLeftColor: COLORS.border,
    borderStyle: 'dashed',
    marginVertical: 2,
  },
  routeInfo: {
    flex: 1,
    paddingBottom: SPACING.sm,
  },
  routeLabel: {
    ...FONTS.small,
    fontSize: 11,
    letterSpacing: 1,
    marginBottom: 2,
    color: COLORS.textLight,
  },
  routeText: {
    ...FONTS.bodyBold,
    fontSize: 15,
  },
  infoRow: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: COLORS.divider,
    paddingTop: SPACING.md,
    marginBottom: SPACING.md,
  },
  infoBlock: {
    flex: 1,
  },
  infoBlockRight: {
    alignItems: 'center',
  },
  infoLabel: {
    ...FONTS.small,
    marginBottom: 4,
  },
  fareAmount: {
    ...FONTS.price,
    color: COLORS.text,
  },
  etaText: {
    ...FONTS.h3,
    color: COLORS.text,
  },
  actionButton: {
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
  actionButtonText: {
    ...FONTS.button,
    color: COLORS.textOnBrand,
  },
});

export default RideCard;
