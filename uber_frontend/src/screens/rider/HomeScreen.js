import React, { useEffect, useRef, useMemo } from 'react';
import { View, StyleSheet, TouchableOpacity, Text } from 'react-native';
import BottomSheet from '../../components/BottomSheetWrapper';
import MapViewComponent from '../../components/MapViewComponent';
import { getCurrentLocation } from '../../services/locationService';
import useAuthStore from '../../store/authStore';
import { COLORS, FONTS, SPACING, RADIUS, VEHICLE_TYPES } from '../../utils/constants';

const HomeScreen = ({ navigation }) => {
  const [location, setLocation] = React.useState(null);
  const logout = useAuthStore((state) => state.logout);
  
  const bottomSheetRef = useRef(null);
  const snapPoints = useMemo(() => ['35%', '55%'], []);

  useEffect(() => {
    (async () => {
      const loc = await getCurrentLocation();
      setLocation(loc);
    })();
  }, []);

  return (
    <View style={styles.container}>
      <MapViewComponent userLocation={location} />
      
      {/* Top Bar */}
      <View style={styles.topBar}>
        <TouchableOpacity style={styles.profileBtn} onPress={() => navigation.navigate('Profile')}>
          <Text style={styles.profileIcon}>👤</Text>
        </TouchableOpacity>
        <View style={styles.brandPill}>
          <Text style={styles.brandText}>RapidGo</Text>
        </View>
        <TouchableOpacity style={styles.logoutBtn} onPress={logout}>
          <Text style={styles.logoutIcon}>⏻</Text>
        </TouchableOpacity>
      </View>

      {/* Bottom Sheet */}
      <BottomSheet
        ref={bottomSheetRef}
        index={0}
        snapPoints={snapPoints}
        backgroundStyle={styles.sheetBg}
      >
        <View style={styles.sheetContent}>
          {/* Greeting */}
          <Text style={styles.greeting}>Hey there! 👋</Text>
          <Text style={styles.greetingSub}>Where would you like to go?</Text>

          {/* Search Bar */}
          <TouchableOpacity 
            style={styles.searchBar} 
            onPress={() => navigation.navigate('SearchDestination', { pickup: location })}
            activeOpacity={0.8}
          >
            <View style={styles.searchDot} />
            <Text style={styles.searchPlaceholder}>Search destination...</Text>
            <Text style={styles.searchArrow}>→</Text>
          </TouchableOpacity>

          {/* Vehicle Types */}
          <View style={styles.vehicleRow}>
            {VEHICLE_TYPES.map((v) => (
              <TouchableOpacity 
                key={v.id} 
                style={styles.vehicleCard}
                onPress={() => navigation.navigate('SearchDestination', { pickup: location, vehicleType: v.id })}
                activeOpacity={0.8}
              >
                <Text style={styles.vehicleIcon}>{v.icon}</Text>
                <Text style={styles.vehicleLabel}>{v.label}</Text>
                <Text style={styles.vehicleEta}>{v.eta}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </BottomSheet>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  topBar: {
    position: 'absolute',
    top: 50,
    left: SPACING.lg,
    right: SPACING.lg,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    zIndex: 10,
  },
  profileBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.surface,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 4,
  },
  profileIcon: { fontSize: 20 },
  brandPill: {
    backgroundColor: COLORS.brand,
    paddingVertical: 8,
    paddingHorizontal: SPACING.md,
    borderRadius: RADIUS.full,
    shadowColor: COLORS.brand,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  brandText: {
    ...FONTS.bodyBold,
    color: COLORS.textOnBrand,
    letterSpacing: -0.5,
  },
  logoutBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.surface,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 4,
  },
  logoutIcon: { fontSize: 18, color: COLORS.error },
  sheetBg: {
    backgroundColor: COLORS.surface,
  },
  sheetContent: {
    flex: 1,
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.sm,
  },
  greeting: {
    ...FONTS.h2,
    marginBottom: 2,
  },
  greetingSub: {
    ...FONTS.caption,
    marginBottom: SPACING.lg,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surfaceAlt,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.md,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: SPACING.lg,
  },
  searchDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: COLORS.brand,
    marginRight: SPACING.md,
  },
  searchPlaceholder: {
    ...FONTS.body,
    color: COLORS.textLight,
    flex: 1,
  },
  searchArrow: {
    fontSize: 20,
    color: COLORS.textLight,
  },
  vehicleRow: {
    flexDirection: 'row',
    gap: SPACING.md,
  },
  vehicleCard: {
    flex: 1,
    backgroundColor: COLORS.surfaceAlt,
    borderRadius: RADIUS.lg,
    paddingVertical: SPACING.md,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  vehicleIcon: {
    fontSize: 32,
    marginBottom: SPACING.xs,
  },
  vehicleLabel: {
    ...FONTS.bodyBold,
    fontSize: 14,
    marginBottom: 2,
  },
  vehicleEta: {
    ...FONTS.small,
    color: COLORS.textLight,
  },
});

export default HomeScreen;
