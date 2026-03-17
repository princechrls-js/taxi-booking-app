import React, { useEffect, useState, useRef, useMemo } from 'react';
import { View, StyleSheet, TouchableOpacity, Text, ActivityIndicator, ScrollView } from 'react-native';
import BottomSheet from '../../components/BottomSheetWrapper';
import polylineLib from '@mapbox/polyline';
import MapViewComponent from '../../components/MapViewComponent';
import { requestRide } from '../../api/rideApi';
import useRideStore from '../../store/rideStore';
import { COLORS, FONTS, SPACING, RADIUS, VEHICLE_TYPES } from '../../utils/constants';

const FARE_CONFIG = {
  baseFare: 25, costPerKm: 12, costPerMin: 2, minimumFare: 30,
};

const calculateFare = (distanceKm, durationMin) => {
  const fare = FARE_CONFIG.baseFare + (distanceKm * FARE_CONFIG.costPerKm) + (durationMin * FARE_CONFIG.costPerMin);
  return Math.max(Math.round(fare), FARE_CONFIG.minimumFare);
};

const PAY_METHODS = [
  { id: 'cash', icon: '💵', label: 'Cash' },
  { id: 'upi', icon: '📱', label: 'UPI' },
  { id: 'card', icon: '💳', label: 'Card' },
  { id: 'bank', icon: '🏦', label: 'Bank' },
];

const FareEstimateScreen = ({ route, navigation }) => {
  const { pickup, dropoff, dropoffName } = route.params;
  const setRide = useRideStore((state) => state.setRide);

  const [routeData, setRouteData] = useState(null);
  const [routeCoords, setRouteCoords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedVehicle, setSelectedVehicle] = useState('auto');
  const [selectedPay, setSelectedPay] = useState('upi');
  const [requesting, setRequesting] = useState(false);

  const bottomSheetRef = useRef(null);
  const snapPoints = useMemo(() => ['50%', '70%'], []);

  useEffect(() => {
    (async () => {
      try {
        const pLat = parseFloat(pickup.latitude), pLon = parseFloat(pickup.longitude);
        const dLat = parseFloat(dropoff.latitude), dLon = parseFloat(dropoff.longitude);
        const url = `https://router.project-osrm.org/route/v1/driving/${pLon},${pLat};${dLon},${dLat}?overview=full&geometries=polyline`;
        const response = await fetch(url);
        const data = await response.json();
        if (data.code === 'Ok' && data.routes?.length > 0) {
          const r = data.routes[0];
          const distanceKm = r.distance / 1000, durationMin = r.duration / 60;
          const baseFare = calculateFare(distanceKm, durationMin);
          const decoded = polylineLib.decode(r.geometry);
          setRouteCoords(decoded.map(p => ({ latitude: p[0], longitude: p[1] })));
          setRouteData({ distance_km: distanceKm, duration_min: durationMin, estimated_fare: baseFare });
        } else {
          const R = 6371;
          const dLatR = ((dLat - pLat) * Math.PI) / 180, dLonR = ((dLon - pLon) * Math.PI) / 180;
          const a = Math.sin(dLatR/2)**2 + Math.cos(pLat*Math.PI/180)*Math.cos(dLat*Math.PI/180)*Math.sin(dLonR/2)**2;
          const dist = R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
          const dur = (dist / 30) * 60;
          setRouteCoords([{ latitude: pLat, longitude: pLon }, { latitude: dLat, longitude: dLon }]);
          setRouteData({ distance_km: dist, duration_min: dur, estimated_fare: calculateFare(dist, dur) });
        }
      } catch (error) {
        console.error("Route error", error);
        setRouteData({ distance_km: 5, duration_min: 15, estimated_fare: calculateFare(5, 15) });
      } finally { setLoading(false); }
    })();
  }, [pickup, dropoff]);

  const baseFare = routeData?.estimated_fare || 0;
  const getVehicleFare = (mult) => Math.round(baseFare * mult);
  const selVehicle = VEHICLE_TYPES.find(v => v.id === selectedVehicle);

  const handleRequestRide = async () => {
    setRequesting(true);
    try {
      const rideData = await requestRide(pickup, dropoff);
      setRide(rideData);
      navigation.navigate('RideRequest');
    } catch (error) {
      console.error("Ride Request Error:", error?.response?.data || error.message);
      const errMsg = error?.response?.data?.detail?.[0]?.msg || error?.response?.data?.detail || error?.message || 'Error requesting ride';
      alert(`Booking failed: ${errMsg}`);
    } finally { setRequesting(false); }
  };

  return (
    <View style={styles.container}>
      <MapViewComponent userLocation={pickup} dropoffLocation={dropoff} routeCoordinates={routeCoords} />

      <View style={styles.topNav}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton} activeOpacity={0.8}>
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
      </View>

      <BottomSheet ref={bottomSheetRef} index={0} snapPoints={snapPoints} backgroundStyle={styles.sheetBg}>
        <View style={styles.sheetContent}>
          {loading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color={COLORS.brand} />
              <Text style={styles.loadingText}>Finding best routes...</Text>
            </View>
          ) : (
            <ScrollView showsVerticalScrollIndicator={false}>
              {/* Route summary */}
              <View style={styles.routeSummary}>
                <Text style={styles.dropoffName} numberOfLines={1}>{dropoffName}</Text>
                <View style={styles.routeMetrics}>
                  {routeData?.distance_km ? (
                    <View style={styles.metricChip}>
                      <Text style={styles.metricIcon}>📍</Text>
                      <Text style={styles.metricValue}>{routeData.distance_km.toFixed(1)} km</Text>
                    </View>
                  ) : null}
                  {routeData?.duration_min ? (
                    <View style={styles.metricChip}>
                      <Text style={styles.metricIcon}>⏱️</Text>
                      <Text style={styles.metricValue}>{Math.round(routeData.duration_min)} min</Text>
                    </View>
                  ) : null}
                </View>
              </View>

              {/* Vehicle selection */}
              <View style={styles.vehicleList}>
                {VEHICLE_TYPES.map((v) => {
                  const fare = getVehicleFare(v.multiplier);
                  const isSelected = selectedVehicle === v.id;
                  return (
                    <TouchableOpacity key={v.id} style={[styles.vehicleOption, isSelected && styles.vehicleOptionActive]}
                      onPress={() => setSelectedVehicle(v.id)} activeOpacity={0.8}>
                      <Text style={styles.vehicleIcon}>{v.icon}</Text>
                      <View style={styles.vehicleInfo}>
                        <Text style={styles.vehicleLabel}>{v.label}</Text>
                        <Text style={styles.vehicleEta}>{v.eta}</Text>
                      </View>
                      <Text style={[styles.vehiclePrice, isSelected && styles.vehiclePriceActive]}>₹{fare}</Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              {/* Payment method selector */}
              <Text style={styles.payTitle}>Payment</Text>
              <View style={styles.payRow}>
                {PAY_METHODS.map((m) => {
                  const active = selectedPay === m.id;
                  return (
                    <TouchableOpacity key={m.id} style={[styles.payPill, active && styles.payPillActive]}
                      onPress={() => setSelectedPay(m.id)} activeOpacity={0.8}>
                      <Text style={styles.payPillIcon}>{m.icon}</Text>
                      <Text style={[styles.payPillLabel, active && styles.payPillLabelActive]}>{m.label}</Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              {/* Book button */}
              <TouchableOpacity style={[styles.bookButton, requesting && styles.bookButtonDisabled]}
                onPress={handleRequestRide} activeOpacity={0.85} disabled={requesting}>
                {requesting ? (
                  <ActivityIndicator color={COLORS.textOnBrand} />
                ) : (
                  <Text style={styles.bookButtonText}>
                    Book {selVehicle?.label} · ₹{getVehicleFare(selVehicle?.multiplier || 1)}
                  </Text>
                )}
              </TouchableOpacity>
            </ScrollView>
          )}
        </View>
      </BottomSheet>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  topNav: { position: 'absolute', top: 50, left: SPACING.lg, zIndex: 10 },
  backButton: {
    width: 44, height: 44, borderRadius: 22, backgroundColor: COLORS.surface,
    justifyContent: 'center', alignItems: 'center',
    shadowColor: COLORS.shadow, shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 6, elevation: 4,
  },
  backIcon: { fontSize: 22, color: COLORS.text },
  sheetBg: { backgroundColor: COLORS.surface },
  sheetContent: { flex: 1, paddingHorizontal: SPACING.lg },
  loadingContainer: { alignItems: 'center', paddingTop: SPACING.xl },
  loadingText: { ...FONTS.caption, marginTop: SPACING.md },
  routeSummary: { paddingBottom: SPACING.md, borderBottomWidth: 1, borderBottomColor: COLORS.divider, marginBottom: SPACING.md },
  dropoffName: { ...FONTS.h3, marginBottom: SPACING.sm },
  routeMetrics: { flexDirection: 'row', gap: SPACING.sm },
  metricChip: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.surfaceAlt, paddingVertical: 6, paddingHorizontal: 12, borderRadius: RADIUS.full },
  metricIcon: { fontSize: 12, marginRight: 4 },
  metricValue: { ...FONTS.small, color: COLORS.text, fontWeight: '600' },
  vehicleList: { marginBottom: SPACING.sm },
  vehicleOption: {
    flexDirection: 'row', alignItems: 'center', paddingVertical: SPACING.md, paddingHorizontal: SPACING.md,
    borderRadius: RADIUS.md, marginBottom: SPACING.sm, borderWidth: 1.5, borderColor: COLORS.border,
  },
  vehicleOptionActive: { borderColor: COLORS.brand, backgroundColor: COLORS.brandLight },
  vehicleIcon: { fontSize: 28, marginRight: SPACING.md },
  vehicleInfo: { flex: 1 },
  vehicleLabel: { ...FONTS.bodyBold, fontSize: 15 },
  vehicleEta: { ...FONTS.small },
  vehiclePrice: { ...FONTS.h3, color: COLORS.textSecondary },
  vehiclePriceActive: { color: COLORS.text },

  // Payment selector
  payTitle: { ...FONTS.bodyBold, fontSize: 14, color: COLORS.textSecondary, marginBottom: SPACING.sm, textTransform: 'uppercase', letterSpacing: 0.5 },
  payRow: { flexDirection: 'row', gap: SPACING.sm, marginBottom: SPACING.lg },
  payPill: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    paddingVertical: 10, borderRadius: RADIUS.full,
    backgroundColor: COLORS.surfaceAlt, borderWidth: 1.5, borderColor: COLORS.border,
  },
  payPillActive: { backgroundColor: COLORS.brandLight, borderColor: COLORS.brand },
  payPillIcon: { fontSize: 16, marginRight: 4 },
  payPillLabel: { ...FONTS.small, fontWeight: '700', color: COLORS.textSecondary, fontSize: 12 },
  payPillLabelActive: { color: COLORS.textOnBrand },

  // Book button
  bookButton: {
    backgroundColor: COLORS.brand, paddingVertical: SPACING.md, borderRadius: RADIUS.md, alignItems: 'center',
    shadowColor: COLORS.brand, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 4,
    marginBottom: SPACING.lg,
  },
  bookButtonDisabled: { opacity: 0.7 },
  bookButtonText: { ...FONTS.button, color: COLORS.textOnBrand, fontSize: 17 },
});

export default FareEstimateScreen;
