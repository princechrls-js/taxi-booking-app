import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator } from 'react-native';
import { COLORS, FONTS, SPACING, RADIUS } from '../../utils/constants';
import { getDriverEarnings } from '../../api/rideApi';
import { useIsFocused } from '@react-navigation/native';

const EarningsScreen = ({ navigation }) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const isFocused = useIsFocused();

  useEffect(() => {
    if (isFocused) {
      loadEarnings();
    }
  }, [isFocused]);

  const loadEarnings = async () => {
    try {
      setLoading(true);
      const res = await getDriverEarnings();
      setData(res);
    } catch (error) {
      console.warn("Failed to load earnings", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn} activeOpacity={0.8}>
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Earnings</Text>
        <View style={{ width: 44 }} />
      </View>

      {loading && !data ? (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <ActivityIndicator size="large" color={COLORS.brand} />
        </View>
      ) : (
        <>
          {/* Earnings Card */}
          <View style={styles.earningsCard}>
            <Text style={styles.earningsLabel}>Today's Earnings</Text>
            <Text style={styles.earningsAmount}>₹{data?.today_earnings || 0}</Text>
            <View style={styles.earningsFooter}>
              <Text style={styles.footerText}>💰 Keep going, Captain!</Text>
            </View>
          </View>

          {/* Stats Row */}
          <View style={styles.statsRow}>
            <View style={styles.statCard}>
              <Text style={styles.statValue}>{data?.today_rides || 0}</Text>
              <Text style={styles.statLabel}>Trips</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statValue}>{data?.online_hours || '0h 0m'}</Text>
              <Text style={styles.statLabel}>Online</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statValue}>⭐ 4.8</Text>
              <Text style={styles.statLabel}>Rating</Text>
            </View>
          </View>

          {/* Weekly Summary */}
          <View style={styles.weekCard}>
            <Text style={styles.weekTitle}>This Week</Text>
            <View style={styles.weekRow}>
              <Text style={styles.weekLabel}>Total Rides</Text>
              <Text style={styles.weekValue}>{data?.week_rides || 0}</Text>
            </View>
            <View style={styles.weekRow}>
              <Text style={styles.weekLabel}>Total Earnings</Text>
              <Text style={[styles.weekValue, { color: COLORS.success }]}>₹{data?.week_earnings || 0}</Text>
            </View>
            <View style={styles.weekRow}>
              <Text style={styles.weekLabel}>Distance</Text>
              <Text style={styles.weekValue}>{data?.week_distance_km || 0} km</Text>
            </View>
          </View>
        </>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background, paddingTop: 50 },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: SPACING.lg, paddingVertical: SPACING.md,
  },
  backBtn: {
    width: 44, height: 44, borderRadius: 22, backgroundColor: COLORS.surface,
    justifyContent: 'center', alignItems: 'center',
  },
  backIcon: { fontSize: 22, color: COLORS.text },
  headerTitle: { ...FONTS.h3 },
  earningsCard: {
    backgroundColor: COLORS.primary, borderRadius: RADIUS.xl, marginHorizontal: SPACING.lg,
    padding: SPACING.xl, alignItems: 'center', marginBottom: SPACING.lg,
  },
  earningsLabel: { ...FONTS.caption, color: COLORS.textWhite, opacity: 0.8, marginBottom: SPACING.xs },
  earningsAmount: { fontSize: 48, fontWeight: '800', color: COLORS.brand, marginBottom: SPACING.sm },
  earningsFooter: {
    backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: RADIUS.full,
    paddingVertical: SPACING.xs, paddingHorizontal: SPACING.md,
  },
  footerText: { ...FONTS.small, color: COLORS.textWhite },
  statsRow: { flexDirection: 'row', gap: SPACING.md, paddingHorizontal: SPACING.lg, marginBottom: SPACING.lg },
  statCard: {
    flex: 1, backgroundColor: COLORS.surface, borderRadius: RADIUS.lg, padding: SPACING.md,
    alignItems: 'center', shadowColor: COLORS.shadow, shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06, shadowRadius: 8, elevation: 2,
  },
  statValue: { ...FONTS.h3, marginBottom: SPACING.xs },
  statLabel: { ...FONTS.small },
  weekCard: {
    backgroundColor: COLORS.surface, borderRadius: RADIUS.xl, marginHorizontal: SPACING.lg,
    padding: SPACING.lg, shadowColor: COLORS.shadow, shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06, shadowRadius: 8, elevation: 2,
  },
  weekTitle: { ...FONTS.h3, marginBottom: SPACING.md },
  weekRow: {
    flexDirection: 'row', justifyContent: 'space-between', paddingVertical: SPACING.sm,
    borderBottomWidth: 1, borderBottomColor: COLORS.divider,
  },
  weekLabel: { ...FONTS.body, color: COLORS.textSecondary },
  weekValue: { ...FONTS.bodyBold },
});

export default EarningsScreen;
