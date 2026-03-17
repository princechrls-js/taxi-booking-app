import React, { useEffect, useState, useRef, useMemo, useCallback } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Platform, Animated } from 'react-native';
import { useIsFocused } from '@react-navigation/native';
import BottomSheet from '../../components/BottomSheetWrapper';
import MapViewComponent from '../../components/MapViewComponent';
import RideRequestModal from '../../components/RideRequestModal';
import { getCurrentLocation, startLocationTracking, stopLocationTracking } from '../../services/locationService';
import { goOnline, goOffline, updateLocation, registerDriver } from '../../api/driverApi';
import { acceptRide, getDriverEarnings } from '../../api/rideApi';
import useAuthStore from '../../store/authStore';
import useDriverStore from '../../store/driverStore';
import useRideStore from '../../store/rideStore';
import websocketService from '../../services/websocketService';
import { COLORS, FONTS, SPACING, RADIUS } from '../../utils/constants';

const showAlert = (title, msg) => {
  if (Platform.OS === 'web') window.alert(`${title}\n${msg}`);
  else { const { Alert } = require('react-native'); Alert.alert(title, msg); }
};

const DriverHomeScreen = ({ navigation }) => {
  const logout = useAuthStore((state) => state.logout);
  const { isOnline, setOnlineStatus, location, setLocation } = useDriverStore();
  const { setRide, setRideStatus } = useRideStore();
  const [incomingRequest, setIncomingRequest] = useState(null);
  const [toggling, setToggling] = useState(false);
  const [todayEarnings, setTodayEarnings] = useState('₹0');
  const [todayTrips, setTodayTrips] = useState(0);
  const [rating] = useState(4.8);
  const [onlineHours, setOnlineHours] = useState('0h 0m');
  const isFocused = useIsFocused();

  const bottomSheetRef = useRef(null);
  const snapPoints = useMemo(() => ['30%', '55%'], []);
  const pulseAnim = useRef(new Animated.Value(1)).current;

  // Pulse animation for online status
  useEffect(() => {
    if (isOnline) {
      const pulse = Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, { toValue: 1.15, duration: 1000, useNativeDriver: false }),
          Animated.timing(pulseAnim, { toValue: 1, duration: 1000, useNativeDriver: false }),
        ])
      );
      pulse.start();
      return () => pulse.stop();
    }
  }, [isOnline]);

  useEffect(() => {
    if (isFocused) {
      getDriverEarnings().then(res => {
        if(res) {
          setTodayEarnings(`₹${res.today_earnings}`);
          setTodayTrips(res.today_rides);
          setOnlineHours(res.online_hours);
        }
      }).catch(err => console.warn('Failed to load metrics widget', err));
    }
  }, [isFocused]);

  useEffect(() => {
    (async () => {
      const loc = await getCurrentLocation();
      if (loc) {
        setLocation(loc);
        if (isOnline) {
          updateLocation(loc.latitude, loc.longitude);
        }
      }
    })();
    
    // Manage background tracking based on online status
    if (isOnline) {
      startLocationTracking();
    } else {
      stopLocationTracking();
    }
  }, [isOnline]);

  useEffect(() => {
    const handleNewRequest = (ride) => setIncomingRequest(ride);
    websocketService.onNewRideRequest(handleNewRequest);
    return () => websocketService.offNewRideRequest(handleNewRequest);
  }, []);

  const toggleOnline = useCallback(async () => {
    if (toggling) return;
    setToggling(true);
    try {
      if (isOnline) {
        console.log('[Driver] Toggling Offline...');
        // Stop location tracking FIRST to prevent the interval from hitting
        // the /driver/location endpoint after status changes to offline
        stopLocationTracking();
        await goOffline();
        setOnlineStatus(false);
      } else {
        try {
          console.log('[Driver] Toggling Online...');
          await goOnline();
        } catch (onlineError) {
          const status = onlineError?.response?.status;
          const detail = onlineError?.response?.data?.detail || '';
          
          console.log(`[Driver] Online toggle failed: ${status} - ${detail}`);
          
          // If driver profile not found, auto-register and retry
          if (detail.toLowerCase().includes('driver profile not found') || status === 401) {
            console.log('[Driver] Profile missing. Attempting auto-registration...');
            await registerDriver({
              driver_license_number: 'DL-AUTO-' + Date.now(),
              vehicle: {
                make: 'Honda',
                model: 'City',
                year: 2023,
                license_plate: 'TN-01-BK-4567',
                color: 'White',
              },
            });
            console.log('[Driver] Registration successful. Retrying online toggle...');
            await goOnline();
          } else {
            throw onlineError;
          }
        }
        setOnlineStatus(true);
      }
    } catch (error) {
      console.error('[Driver] Toggle error:', error?.response?.data || error.message);
      const detail = error?.response?.data?.detail || 'Failed to change status. Please try again.';
      showAlert('Error', detail);
    } finally {
      setToggling(false);
    }
  }, [isOnline, toggling]);

  const handleAcceptRequest = async () => {
    try {
      const rideResponse = await acceptRide(incomingRequest.id);
      // Use the API response (properly structured with nested pickup/dropoff)
      // instead of the raw WebSocket payload which may have flat fields
      setRide(rideResponse);
      setRideStatus('accepted');
      setIncomingRequest(null);
      navigation.navigate('Navigation');
    } catch (error) {
      showAlert('Error', 'Failed to accept ride. Please try again.');
    }
  };

  return (
    <View style={styles.container}>
      {/* Map without PICKUP label */}
      <MapViewComponent userLocation={location} showPickupLabel={false} />

      {/* Online/Offline Toggle Bar */}
      <View style={styles.topBar}>
        <TouchableOpacity
          style={[styles.toggleButton, isOnline ? styles.toggleOnline : styles.toggleOffline]}
          onPress={toggleOnline}
          activeOpacity={0.8}
          disabled={toggling}
        >
          <Animated.View style={[
            styles.toggleIndicator,
            isOnline ? styles.indicatorOnline : styles.indicatorOffline,
            isOnline ? { transform: [{ scale: pulseAnim }] } : {},
          ]}>
            <View style={[styles.indicatorDot, { backgroundColor: isOnline ? '#fff' : '#999' }]} />
          </Animated.View>
          <Text style={[styles.toggleText, isOnline ? styles.toggleTextOnline : styles.toggleTextOffline]}>
            {toggling ? 'Switching...' : isOnline ? 'ONLINE' : 'OFFLINE'}
          </Text>
          <View style={[styles.toggleSwitch, isOnline ? styles.switchOn : styles.switchOff]}>
            <View style={[styles.switchThumb, isOnline ? styles.thumbOn : styles.thumbOff]} />
          </View>
        </TouchableOpacity>

        {/* Notification bell */}
        <TouchableOpacity style={styles.iconBtn} onPress={() => navigation.navigate('DriverProfile')} activeOpacity={0.8}>
          <Text style={styles.iconText}>👤</Text>
        </TouchableOpacity>
      </View>

      {/* Bottom Sheet */}
      <BottomSheet ref={bottomSheetRef} index={0} snapPoints={snapPoints} backgroundStyle={styles.sheetBg}>
        <View style={styles.sheetContent}>
          {/* Status card */}
          <View style={[styles.statusCard, isOnline ? styles.statusCardOnline : styles.statusCardOffline]}>
            <View style={styles.statusLeft}>
              <Text style={styles.statusEmoji}>{isOnline ? '🟢' : '🔴'}</Text>
              <View>
                <Text style={styles.statusTitle}>{isOnline ? 'You are Online' : 'You are Offline'}</Text>
                <Text style={styles.statusSub}>{isOnline ? 'Accepting ride requests' : 'Go online to receive rides'}</Text>
              </View>
            </View>
          </View>

          {/* Today's summary row */}
          <View style={styles.summaryRow}>
            <View style={styles.summaryItem}>
              <Text style={styles.summaryValue}>{todayEarnings}</Text>
              <Text style={styles.summaryLabel}>Earnings</Text>
            </View>
            <View style={styles.summaryDivider} />
            <View style={styles.summaryItem}>
              <Text style={styles.summaryValue}>{todayTrips}</Text>
              <Text style={styles.summaryLabel}>Trips</Text>
            </View>
            <View style={styles.summaryDivider} />
            <View style={styles.summaryItem}>
              <Text style={styles.summaryValue}>{onlineHours}</Text>
              <Text style={styles.summaryLabel}>Online</Text>
            </View>
            <View style={styles.summaryDivider} />
            <View style={styles.summaryItem}>
              <Text style={styles.summaryValue}>⭐ {rating}</Text>
              <Text style={styles.summaryLabel}>Rating</Text>
            </View>
          </View>

          {/* Quick Actions */}
          <View style={styles.quickActions}>
            <TouchableOpacity style={styles.actionCard} onPress={() => navigation.navigate('Earnings')} activeOpacity={0.8}>
              <View style={[styles.actionIconBg, { backgroundColor: '#E8F5E9' }]}>
                <Text style={styles.actionIcon}>💰</Text>
              </View>
              <Text style={styles.actionLabel}>Earnings</Text>
              <Text style={styles.actionArrow}>›</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.actionCard} onPress={() => navigation.navigate('DriverHistory')} activeOpacity={0.8}>
              <View style={[styles.actionIconBg, { backgroundColor: '#E3F2FD' }]}>
                <Text style={styles.actionIcon}>📋</Text>
              </View>
              <Text style={styles.actionLabel}>History</Text>
              <Text style={styles.actionArrow}>›</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.actionCard} onPress={() => navigation.navigate('DriverProfile')} activeOpacity={0.8}>
              <View style={[styles.actionIconBg, { backgroundColor: '#F3E5F5' }]}>
                <Text style={styles.actionIcon}>👤</Text>
              </View>
              <Text style={styles.actionLabel}>Profile</Text>
              <Text style={styles.actionArrow}>›</Text>
            </TouchableOpacity>
          </View>
        </View>
      </BottomSheet>

      <RideRequestModal
        visible={!!incomingRequest}
        request={incomingRequest}
        onAccept={handleAcceptRequest}
        onReject={() => setIncomingRequest(null)}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },

  // ── Top bar ──
  topBar: {
    position: 'absolute', top: 40, left: SPACING.lg, right: SPACING.lg,
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', zIndex: 10,
  },
  toggleButton: {
    flexDirection: 'row', alignItems: 'center',
    paddingVertical: 10, paddingHorizontal: 14,
    borderRadius: 30,
    shadowColor: '#000', shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.12, shadowRadius: 8, elevation: 5,
  },
  toggleOnline: { backgroundColor: '#1B5E20' },
  toggleOffline: { backgroundColor: COLORS.surface },
  toggleIndicator: {
    width: 28, height: 28, borderRadius: 14,
    justifyContent: 'center', alignItems: 'center', marginRight: 10,
  },
  indicatorOnline: { backgroundColor: 'rgba(255,255,255,0.2)' },
  indicatorOffline: { backgroundColor: COLORS.surfaceAlt },
  indicatorDot: { width: 10, height: 10, borderRadius: 5 },
  toggleText: { fontWeight: '800', fontSize: 14, letterSpacing: 1.5, marginRight: 12 },
  toggleTextOnline: { color: '#fff' },
  toggleTextOffline: { color: COLORS.textSecondary },
  toggleSwitch: { width: 42, height: 24, borderRadius: 12, justifyContent: 'center', paddingHorizontal: 2 },
  switchOn: { backgroundColor: '#4CAF50' },
  switchOff: { backgroundColor: COLORS.border },
  switchThumb: { width: 20, height: 20, borderRadius: 10 },
  thumbOn: { backgroundColor: '#fff', alignSelf: 'flex-end' },
  thumbOff: { backgroundColor: '#bbb', alignSelf: 'flex-start' },

  iconBtn: {
    width: 44, height: 44, borderRadius: 22, backgroundColor: COLORS.surface,
    justifyContent: 'center', alignItems: 'center',
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 6, elevation: 4,
  },
  iconText: { fontSize: 20 },

  // ── Bottom sheet ──
  sheetBg: { backgroundColor: COLORS.surface, borderTopLeftRadius: 24, borderTopRightRadius: 24 },
  sheetContent: { paddingHorizontal: SPACING.lg, paddingTop: SPACING.xs },

  // Status card
  statusCard: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    padding: SPACING.md, borderRadius: RADIUS.lg, marginBottom: SPACING.md,
  },
  statusCardOnline: { backgroundColor: '#E8F5E9', borderWidth: 1, borderColor: '#A5D6A7' },
  statusCardOffline: { backgroundColor: '#FFEBEE', borderWidth: 1, borderColor: '#EF9A9A' },
  statusLeft: { flexDirection: 'row', alignItems: 'center' },
  statusEmoji: { fontSize: 20, marginRight: SPACING.sm },
  statusTitle: { ...FONTS.bodyBold, fontSize: 15 },
  statusSub: { ...FONTS.small, color: COLORS.textLight, marginTop: 1 },

  // Summary row
  summaryRow: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.surfaceAlt,
    borderRadius: RADIUS.lg, padding: SPACING.md, marginBottom: SPACING.md,
  },
  summaryItem: { flex: 1, alignItems: 'center' },
  summaryValue: { ...FONTS.bodyBold, fontSize: 16 },
  summaryLabel: { ...FONTS.small, color: COLORS.textLight, marginTop: 2, fontSize: 11 },
  summaryDivider: { width: 1, height: 30, backgroundColor: COLORS.border },

  // Quick actions
  quickActions: { gap: SPACING.sm },
  actionCard: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: COLORS.surfaceAlt, borderRadius: RADIUS.md,
    padding: SPACING.md, borderWidth: 1, borderColor: COLORS.border,
  },
  actionIconBg: {
    width: 40, height: 40, borderRadius: 12,
    justifyContent: 'center', alignItems: 'center', marginRight: SPACING.md,
  },
  actionIcon: { fontSize: 20 },
  actionLabel: { ...FONTS.bodyBold, fontSize: 15, flex: 1 },
  actionArrow: { fontSize: 22, color: COLORS.textLight, fontWeight: '300' },
});

export default DriverHomeScreen;
