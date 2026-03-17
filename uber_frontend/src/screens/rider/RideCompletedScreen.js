import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator, Alert, Platform, ScrollView } from 'react-native';
import useRideStore from '../../store/rideStore';
import { COLORS, FONTS, SPACING, RADIUS } from '../../utils/constants';
import { createPaymentIntent, processPayment } from '../../api/paymentApi';

const showAlert = (title, message) => {
  if (Platform.OS === 'web') {
    window.alert(`${title}\n${message}`);
  } else {
    Alert.alert(title, message);
  }
};

const PAYMENT_METHODS = [
  { id: 'cash', icon: '💵', label: 'Cash', desc: 'Pay driver directly', color: '#00C853', bgColor: '#E8F8EF' },
  { id: 'upi', icon: '📱', label: 'UPI', desc: 'GPay, PhonePe, Paytm', color: '#6C3FD1', bgColor: '#F3EEFF' },
  { id: 'card', icon: '💳', label: 'Card', desc: 'Debit / Credit card', color: '#007AFF', bgColor: '#E3F2FD' },
  { id: 'netbanking', icon: '🏦', label: 'Net Banking', desc: 'All major banks', color: '#FF9500', bgColor: '#FFF3E0' },
];

const RideCompletedScreen = ({ navigation }) => {
  const currentRide = useRideStore((state) => state.currentRide);
  const clearRide = useRideStore((state) => state.clearRide);
  const [paymentMethod, setPaymentMethod] = useState('upi');
  const [loading, setLoading] = useState(false);
  const [paid, setPaid] = useState(false);

  const fare = currentRide?.estimated_fare || currentRide?.actual_fare || 0;
  const pickup = currentRide?.pickup?.address || 'Pickup';
  const dropoff = currentRide?.dropoff?.address || 'Destination';

  const handlePay = async () => {
    if (!currentRide) return;
    setLoading(true);
    try {
      if (paymentMethod === 'card') {
        await createPaymentIntent(currentRide.id, fare, 'card');
      } else if (paymentMethod === 'cash') {
        await processPayment(currentRide.id, fare, 'cash');
      } else {
        // UPI and Net Banking — use the same flow as card for now
        await processPayment(currentRide.id, fare, paymentMethod === 'upi' ? 'wallet' : 'card');
      }
      setPaid(true);
    } catch (error) {
      showAlert('Payment Error', error?.response?.data?.detail || 'Payment failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleFinish = () => { clearRide(); navigation.navigate('Home'); };
  const handleRate = () => { navigation.navigate('RateDriver'); };

  // Auto navigate to RateDriver after success
  useEffect(() => {
    if (paid) {
      const timer = setTimeout(() => {
        handleRate();
      }, 3000); // Auto navigate after 3 seconds
      return () => clearTimeout(timer);
    }
  }, [paid]);

  const selectedMethod = PAYMENT_METHODS.find(m => m.id === paymentMethod);

  // ── PAYMENT SUCCESS SCREEN ──
  if (paid) {
    return (
      <View style={styles.container}>
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          <View style={styles.successCard}>
            {/* Success animation circle */}
            <View style={styles.successOuter}>
              <View style={styles.successCircle}>
                <Text style={styles.checkmark}>✓</Text>
              </View>
            </View>
            <Text style={styles.successTitle}>Payment Successful!</Text>
            <Text style={styles.successSubtitle}>Your ride has been completed</Text>

            {/* Receipt card */}
            <View style={styles.receiptCard}>
              <View style={styles.receiptHeader}>
                <Text style={styles.receiptHeaderText}>TRIP RECEIPT</Text>
                <Text style={styles.receiptId}>#{currentRide?.id?.slice(0, 8) || '---'}</Text>
              </View>

              <View style={styles.receiptDivider} />

              <View style={styles.receiptRow}>
                <View style={styles.receiptDot}>
                  <View style={[styles.dotInner, { backgroundColor: COLORS.pickupGreen }]} />
                </View>
                <Text style={styles.receiptAddress} numberOfLines={1}>{pickup}</Text>
              </View>
              <View style={styles.receiptConnector} />
              <View style={styles.receiptRow}>
                <View style={styles.receiptDot}>
                  <View style={[styles.dotInner, { backgroundColor: COLORS.dropoffRed }]} />
                </View>
                <Text style={styles.receiptAddress} numberOfLines={1}>{dropoff}</Text>
              </View>

              <View style={styles.receiptDivider} />

              <View style={styles.receiptFareRow}>
                <Text style={styles.receiptFareLabel}>Total Paid</Text>
                <Text style={styles.receiptFareAmount}>₹{fare.toFixed(0)}</Text>
              </View>
              <View style={styles.receiptMethodRow}>
                <Text style={styles.receiptMethodLabel}>Paid via</Text>
                <View style={styles.receiptMethodBadge}>
                  <Text style={styles.receiptMethodIcon}>{selectedMethod?.icon}</Text>
                  <Text style={styles.receiptMethodText}>{selectedMethod?.label}</Text>
                </View>
              </View>
            </View>

            {/* Action buttons */}
            <TouchableOpacity style={styles.rateButton} onPress={handleRate} activeOpacity={0.85}>
              <Text style={styles.rateButtonText}>Rate your Captain ⭐️</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.doneButton} onPress={handleFinish} activeOpacity={0.85}>
              <Text style={styles.doneButtonText}>Done (Skip Rating)</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </View>
    );
  }

  // ── PAYMENT SELECTION SCREEN ──
  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.mainCard}>
          {/* Header */}
          <Text style={styles.arrivalEmoji}>🎉</Text>
          <Text style={styles.title}>You've arrived!</Text>
          <Text style={styles.subtitle}>Hope you enjoyed your ride</Text>

          {/* Trip summary */}
          <View style={styles.tripSummary}>
            <View style={styles.tripRow}>
              <View style={[styles.tripDot, { backgroundColor: COLORS.pickupGreen }]} />
              <Text style={styles.tripText} numberOfLines={1}>{pickup}</Text>
            </View>
            <View style={styles.tripLine} />
            <View style={styles.tripRow}>
              <View style={[styles.tripDot, { backgroundColor: COLORS.dropoffRed }]} />
              <Text style={styles.tripText} numberOfLines={1}>{dropoff}</Text>
            </View>
          </View>

          {/* Fare display */}
          <View style={styles.fareSection}>
            <View style={styles.fareGlow} />
            <Text style={styles.fareCurrencySmall}>₹</Text>
            <Text style={styles.fareAmountBig}>{fare.toFixed(0)}</Text>
          </View>

          {/* Payment methods */}
          <Text style={styles.sectionLabel}>Choose Payment Method</Text>
          <View style={styles.methodGrid}>
            {PAYMENT_METHODS.map((m) => {
              const isActive = paymentMethod === m.id;
              return (
                <TouchableOpacity
                  key={m.id}
                  style={[
                    styles.methodCard,
                    isActive && { borderColor: m.color, backgroundColor: m.bgColor },
                  ]}
                  onPress={() => setPaymentMethod(m.id)}
                  activeOpacity={0.75}
                >
                  <View style={[styles.methodIconCircle, isActive && { backgroundColor: m.color + '18' }]}>
                    <Text style={styles.methodEmoji}>{m.icon}</Text>
                  </View>
                  <Text style={[styles.methodLabel, isActive && { color: m.color }]}>{m.label}</Text>
                  <Text style={styles.methodDesc}>{m.desc}</Text>
                  {isActive && (
                    <View style={[styles.activeIndicator, { backgroundColor: m.color }]}>
                      <Text style={styles.activeCheck}>✓</Text>
                    </View>
                  )}
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Pay button */}
          <TouchableOpacity
            style={[styles.payButton, loading && styles.buttonDisabled]}
            onPress={handlePay}
            disabled={loading}
            activeOpacity={0.85}
          >
            {loading ? (
              <ActivityIndicator color={COLORS.textOnBrand} />
            ) : (
              <View style={styles.payButtonContent}>
                <Text style={styles.payButtonText}>Pay ₹{fare.toFixed(0)}</Text>
                <View style={styles.payMethodPill}>
                  <Text style={styles.payMethodPillIcon}>{selectedMethod?.icon}</Text>
                  <Text style={styles.payMethodPillText}>{selectedMethod?.label}</Text>
                </View>
              </View>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  scrollContent: { flexGrow: 1, justifyContent: 'center', padding: SPACING.lg },

  // ── Main card ──
  mainCard: {
    backgroundColor: COLORS.surface, borderRadius: RADIUS.xl, padding: SPACING.xl, alignItems: 'center',
    shadowColor: COLORS.shadow, shadowOffset: { width: 0, height: 12 }, shadowOpacity: 0.08, shadowRadius: 32, elevation: 8,
  },
  arrivalEmoji: { fontSize: 52, marginBottom: SPACING.sm },
  title: { ...FONTS.h2, fontSize: 24, marginBottom: 4 },
  subtitle: { ...FONTS.caption, fontSize: 14, marginBottom: SPACING.lg },

  // ── Trip summary ──
  tripSummary: {
    width: '100%', backgroundColor: COLORS.surfaceAlt, borderRadius: RADIUS.lg, padding: SPACING.md, marginBottom: SPACING.lg,
  },
  tripRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 4 },
  tripDot: { width: 10, height: 10, borderRadius: 5, marginRight: SPACING.md },
  tripLine: { width: 2, height: 16, backgroundColor: COLORS.border, marginLeft: 4, marginVertical: 2 },
  tripText: { ...FONTS.body, fontSize: 14, flex: 1 },

  // ── Fare ──
  fareSection: {
    flexDirection: 'row', alignItems: 'baseline', justifyContent: 'center', marginBottom: SPACING.xl, position: 'relative',
  },
  fareGlow: {
    position: 'absolute', width: 120, height: 120, borderRadius: 60,
    backgroundColor: COLORS.brandLight, top: -30, opacity: 0.5,
  },
  fareCurrencySmall: { ...FONTS.h2, fontSize: 22, color: COLORS.textSecondary, marginRight: 2 },
  fareAmountBig: { fontSize: 52, fontWeight: '800', color: COLORS.text, letterSpacing: -2 },

  // ── Payment methods ──
  sectionLabel: {
    ...FONTS.bodyBold, fontSize: 15, color: COLORS.textSecondary, alignSelf: 'flex-start',
    marginBottom: SPACING.md, textTransform: 'uppercase', letterSpacing: 0.5,
  },
  methodGrid: {
    flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.sm, width: '100%', marginBottom: SPACING.lg,
  },
  methodCard: {
    width: '48%', flexGrow: 1, flexBasis: '45%',
    backgroundColor: COLORS.surfaceAlt, borderRadius: RADIUS.lg, padding: SPACING.md,
    borderWidth: 2, borderColor: COLORS.border, position: 'relative', overflow: 'hidden',
  },
  methodIconCircle: {
    width: 44, height: 44, borderRadius: 22, backgroundColor: COLORS.background,
    justifyContent: 'center', alignItems: 'center', marginBottom: SPACING.sm,
  },
  methodEmoji: { fontSize: 22 },
  methodLabel: { ...FONTS.bodyBold, fontSize: 15, marginBottom: 2 },
  methodDesc: { ...FONTS.small, fontSize: 11, color: COLORS.textLight },
  activeIndicator: {
    position: 'absolute', top: 10, right: 10, width: 22, height: 22, borderRadius: 11,
    justifyContent: 'center', alignItems: 'center',
  },
  activeCheck: { color: '#fff', fontSize: 12, fontWeight: '800' },

  // ── Pay button ──
  payButton: {
    backgroundColor: COLORS.brand, paddingVertical: 16, borderRadius: RADIUS.md, width: '100%',
    alignItems: 'center', shadowColor: COLORS.brand, shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35, shadowRadius: 12, elevation: 6,
  },
  buttonDisabled: { opacity: 0.7 },
  payButtonContent: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  payButtonText: { ...FONTS.button, color: COLORS.textOnBrand, fontSize: 19, marginRight: SPACING.sm },
  payMethodPill: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(26,26,46,0.1)',
    paddingHorizontal: 10, paddingVertical: 4, borderRadius: RADIUS.full,
  },
  payMethodPillIcon: { fontSize: 14, marginRight: 4 },
  payMethodPillText: { fontSize: 12, fontWeight: '700', color: COLORS.textOnBrand },

  // ── Success screen ──
  successCard: {
    backgroundColor: COLORS.surface, borderRadius: RADIUS.xl, padding: SPACING.xl, alignItems: 'center',
    shadowColor: COLORS.shadow, shadowOffset: { width: 0, height: 12 }, shadowOpacity: 0.08, shadowRadius: 32, elevation: 8,
  },
  successOuter: {
    width: 96, height: 96, borderRadius: 48, backgroundColor: COLORS.successLight,
    justifyContent: 'center', alignItems: 'center', marginBottom: SPACING.lg,
  },
  successCircle: {
    width: 72, height: 72, borderRadius: 36, backgroundColor: COLORS.success,
    justifyContent: 'center', alignItems: 'center',
  },
  checkmark: { fontSize: 38, color: '#fff', fontWeight: '700' },
  successTitle: { ...FONTS.h2, fontSize: 24, marginBottom: 4 },
  successSubtitle: { ...FONTS.caption, fontSize: 14, marginBottom: SPACING.lg },

  // ── Receipt ──
  receiptCard: {
    width: '100%', backgroundColor: COLORS.surfaceAlt, borderRadius: RADIUS.lg, padding: SPACING.lg,
    marginBottom: SPACING.lg, borderWidth: 1, borderColor: COLORS.border, borderStyle: 'dashed',
  },
  receiptHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: SPACING.sm },
  receiptHeaderText: { ...FONTS.small, fontSize: 10, letterSpacing: 1.5, fontWeight: '800', color: COLORS.textLight },
  receiptId: { ...FONTS.small, fontSize: 10, color: COLORS.textLight },
  receiptDivider: { height: 1, backgroundColor: COLORS.border, marginVertical: SPACING.sm, borderStyle: 'dashed' },
  receiptRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 4 },
  receiptDot: { width: 12, height: 12, justifyContent: 'center', alignItems: 'center', marginRight: SPACING.sm },
  dotInner: { width: 8, height: 8, borderRadius: 4 },
  receiptConnector: { width: 1, height: 14, backgroundColor: COLORS.border, marginLeft: 5.5 },
  receiptAddress: { ...FONTS.body, fontSize: 13, flex: 1 },
  receiptFareRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 4 },
  receiptFareLabel: { ...FONTS.bodyBold, fontSize: 15, color: COLORS.textSecondary },
  receiptFareAmount: { fontSize: 28, fontWeight: '800', color: COLORS.text },
  receiptMethodRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  receiptMethodLabel: { ...FONTS.caption, color: COLORS.textLight },
  receiptMethodBadge: { flexDirection: 'row', alignItems: 'center' },
  receiptMethodIcon: { fontSize: 14, marginRight: 4 },
  receiptMethodText: { ...FONTS.small, fontWeight: '700', color: COLORS.text },

  // ── Buttons ──
  rateButton: {
    backgroundColor: COLORS.brandLight, paddingVertical: 14, borderRadius: RADIUS.md, width: '100%',
    alignItems: 'center', marginBottom: SPACING.sm, borderWidth: 1, borderColor: COLORS.brand,
  },
  rateButtonText: { ...FONTS.button, color: COLORS.textOnBrand, fontSize: 16 },
  doneButton: {
    backgroundColor: COLORS.primary, paddingVertical: 14, borderRadius: RADIUS.md, width: '100%', alignItems: 'center',
  },
  doneButtonText: { ...FONTS.button, color: COLORS.textWhite, fontSize: 16 },
});

export default RideCompletedScreen;
