import React, { useState, useRef, useMemo } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView, TextInput, Keyboard, Platform } from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { Ionicons } from '@expo/vector-icons';
import useRideStore from '../../store/rideStore';
import { verifyOTP } from '../../api/rideApi';
import { COLORS, FONTS, SPACING, RADIUS } from '../../utils/constants';

const showAlert = (title, msg) => {
  if (Platform.OS === 'web') window.alert(`${title}\n${msg}`);
  else { const { Alert } = require('react-native'); Alert.alert(title, msg); }
};

const PickupConfirmationScreen = ({ navigation }) => {
  const { currentRide, setRideStatus } = useRideStore();
  const [loading, setLoading] = useState(false);
  const [otp, setOtp] = useState(['', '', '', '']);
  const [otpError, setOtpError] = useState('');
  const inputRefs = [useRef(null), useRef(null), useRef(null), useRef(null)];

  const passengerName = "Passenger"; 
  const pickupAddress = currentRide?.pickup?.address || 'Pickup Location';

  const isOtpComplete = useMemo(() => otp.every(digit => digit !== ''), [otp]);

  const handleOtpChange = (value, index) => {
    if (value.length > 1) value = value.slice(-1); // only last char
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);
    setOtpError('');

    // Auto-focus next input
    if (value !== '' && index < 3) {
      inputRefs[index + 1].current?.focus();
    }
  };

  const handleKeyPress = (e, index) => {
    if (e.nativeEvent.key === 'Backspace' && otp[index] === '' && index > 0) {
      inputRefs[index - 1].current?.focus();
    }
  };

  const handleVerifyAndStart = async () => {
    Keyboard.dismiss();
    const otpString = otp.join('');
    if (otpString.length !== 4) {
      setOtpError('Please enter the complete 4-digit OTP');
      return;
    }
    
    if (!currentRide) return;
    setLoading(true);
    setOtpError('');
    try {
      await verifyOTP(currentRide.id, otpString);
      setRideStatus('ride_started');
      navigation.replace('TripStart');
    } catch (error) {
      const detail = error?.response?.data?.detail || 'Invalid OTP. Please try again.';
      setOtpError(detail);
      setOtp(['', '', '', '']);
      inputRefs[0].current?.focus();
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Back button */}
      <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()} activeOpacity={0.8}>
        <Ionicons name="arrow-back" size={22} color="#000" />
      </TouchableOpacity>

      <KeyboardAwareScrollView 
        contentContainerStyle={styles.scrollContainer}
        enableOnAndroid={true}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.contentWrapper}>
          <View style={styles.header}>
            <View style={styles.iconCircle}>
              <Ionicons name="shield-checkmark" size={40} color={COLORS.brand} />
            </View>
            <Text style={styles.title}>Verify Ride OTP</Text>
            <Text style={styles.subtitle}>Ask the passenger for the 4-digit OTP{'\n'}to confirm their identity and start the trip.</Text>
          </View>

          <View style={styles.card}>
            {/* Passenger info */}
            <View style={styles.passengerRow}>
              <View style={styles.avatar}>
                <Ionicons name="person" size={24} color="#ccc" />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.nameText}>{passengerName}</Text>
                <Text style={styles.addressText} numberOfLines={1}>{pickupAddress}</Text>
              </View>
            </View>

            <View style={styles.divider} />

            {/* OTP Input */}
            <Text style={styles.otpLabel}>Enter OTP</Text>
            <View style={styles.otpContainer}>
              {otp.map((digit, index) => (
                <TextInput
                  key={index}
                  ref={inputRefs[index]}
                  style={[styles.otpInput, digit && styles.otpInputFilled, otpError && styles.otpInputError]}
                  maxLength={1}
                  keyboardType="number-pad"
                  value={digit}
                  onChangeText={(text) => handleOtpChange(text, index)}
                  onKeyPress={(e) => handleKeyPress(e, index)}
                  editable={!loading}
                  selectTextOnFocus
                  autoFocus={index === 0}
                />
              ))}
            </View>

            {otpError ? (
              <Text style={styles.errorText}>{otpError}</Text>
            ) : (
              <Text style={styles.hintText}>The rider has this OTP on their app</Text>
            )}
          </View>
        </View>
      </KeyboardAwareScrollView>

      {/* Fixed bottom action */}
      <View style={styles.footer}>
        <View style={styles.footerContentWrapper}>
          <TouchableOpacity 
            style={[styles.confirmBtn, (!isOtpComplete || loading) && styles.confirmBtnDisabled]} 
            onPress={handleVerifyAndStart}
            disabled={!isOtpComplete || loading}
            activeOpacity={0.8}
          >
            <Text style={styles.confirmText}>
              {loading ? 'Verifying...' : 'Verify & Start Trip'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  scrollContainer: { flexGrow: 1, alignItems: 'center', paddingBottom: 100 },
  contentWrapper: { width: '100%', maxWidth: 500 },
  backBtn: {
    position: 'absolute', top: Platform.OS === 'web' ? 20 : 50, left: 16, zIndex: 10,
    width: 44, height: 44, borderRadius: 22, backgroundColor: COLORS.surface,
    justifyContent: 'center', alignItems: 'center',
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.15, shadowRadius: 6, elevation: 5,
  },
  header: {
    alignItems: 'center',
    padding: SPACING.xl,
    marginTop: 40,
  },
  iconCircle: {
    width: 80, height: 80, borderRadius: 40,
    backgroundColor: COLORS.brandLight,
    justifyContent: 'center', alignItems: 'center',
    marginBottom: SPACING.md,
  },
  title: { ...FONTS.h1, marginBottom: 8 },
  subtitle: { ...FONTS.body, color: COLORS.textLight, textAlign: 'center', lineHeight: 22 },
  card: {
    backgroundColor: COLORS.surface,
    marginHorizontal: SPACING.lg,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.05, shadowRadius: 12, elevation: 2,
    marginBottom: SPACING.xxl,
  },
  passengerRow: { flexDirection: 'row', alignItems: 'center' },
  avatar: { width: 48, height: 48, borderRadius: 24, backgroundColor: COLORS.surfaceAlt, justifyContent: 'center', alignItems: 'center', marginRight: SPACING.md },
  nameText: { ...FONTS.h3, marginBottom: 2 },
  addressText: { ...FONTS.small, color: COLORS.textLight },
  divider: { height: 1, backgroundColor: COLORS.border, marginVertical: SPACING.lg },
  otpLabel: { ...FONTS.bodyBold, textAlign: 'center', marginBottom: SPACING.md },
  otpContainer: { flexDirection: 'row', justifyContent: 'center', marginBottom: SPACING.lg, gap: 12 },
  otpInput: {
    width: 56, height: 64, borderRadius: RADIUS.lg,
    borderWidth: 2, borderColor: COLORS.border,
    backgroundColor: COLORS.surfaceAlt,
    textAlign: 'center',
    fontSize: 28, fontWeight: '800',
    color: COLORS.text,
  },
  otpInputFilled: {
    borderColor: COLORS.brand,
    backgroundColor: COLORS.brandLight,
  },
  otpInputError: {
    borderColor: COLORS.error,
    backgroundColor: COLORS.errorLight,
  },
  errorRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
  },
  errorText: {
    ...FONTS.caption, color: COLORS.error, marginLeft: 6,
  },
  otpHint: {
    ...FONTS.caption, color: COLORS.textLight, textAlign: 'center',
  },
  footer: {
    flex: 1,
    justifyContent: 'flex-end',
    padding: SPACING.lg,
    flexDirection: 'row',
    gap: SPACING.md,
    marginBottom: 20,
  },
  contactBtn: {
    width: 60, height: 60, borderRadius: 30,
    backgroundColor: COLORS.surfaceAlt,
    justifyContent: 'center', alignItems: 'center',
    borderWidth: 1, borderColor: COLORS.border,
  },
  confirmBtn: {
    flex: 1, height: 60,
    backgroundColor: COLORS.brand,
    borderRadius: 30,
    flexDirection: 'row',
    justifyContent: 'center', alignItems: 'center',
  },
  confirmBtnDisabled: { opacity: 0.7 },
  confirmText: {
    ...FONTS.button,
  },
});

export default PickupConfirmationScreen;
