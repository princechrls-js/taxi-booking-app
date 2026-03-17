import React, { useState, useCallback, useRef, useMemo } from 'react';
import { View, StyleSheet, TouchableOpacity, Text, TextInput, FlatList, ActivityIndicator, Platform } from 'react-native';
import BottomSheet from '../../components/BottomSheetWrapper';
import MapViewComponent from '../../components/MapViewComponent';
import { COLORS, FONTS, SPACING, RADIUS, MAPTILER_API_KEY } from '../../utils/constants';

const SearchDestinationScreen = ({ route, navigation }) => {
  const { pickup } = route.params;
  const [search, setSearch] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [debounceTimer, setDebounceTimer] = useState(null);

  const bottomSheetRef = useRef(null);
  const snapPoints = useMemo(() => ['75%', '92%'], []);

  const searchPlaces = useCallback(async (query) => {
    if (!query || query.length < 2) { setResults([]); return; }
    setLoading(true);
    try {
      const response = await fetch(
        `https://api.maptiler.com/geocoding/${encodeURIComponent(query)}.json?key=${MAPTILER_API_KEY}&limit=8&language=en`
      );
      const data = await response.json();
      if (data.features && data.features.length > 0) {
        const places = data.features.map((feature, index) => ({
          id: feature.id || String(index),
          description: feature.place_name || feature.text,
          subtitle: feature.context?.map(c => c.text).join(', ') || '',
          location: { latitude: feature.center[1], longitude: feature.center[0] },
        }));
        setResults(places);
      } else { setResults([]); }
    } catch (error) {
      console.error('MapTiler geocoding error:', error);
      setResults([]);
    } finally { setLoading(false); }
  }, []);

  const handleSearchChange = (text) => {
    setSearch(text);
    if (debounceTimer) clearTimeout(debounceTimer);
    const timer = setTimeout(() => searchPlaces(text), 300);
    setDebounceTimer(timer);
  };

  const handleSelectPlace = (place) => {
    if (!pickup?.latitude || !pickup?.longitude) {
      if (Platform.OS === 'web') window.alert("Unable to detect your pickup location. Please ensure location services are enabled.");
      else { const { Alert } = require('react-native'); Alert.alert("Location Unknown", "Unable to detect your pickup location."); }
      return;
    }
    navigation.navigate('FareEstimate', {
      pickup: { ...pickup, address: pickup?.address || 'Your Location' },
      dropoff: { ...place.location, address: place.description },
      dropoffName: place.description,
    });
  };

  return (
    <View style={styles.container}>
      <MapViewComponent userLocation={pickup} />

      <BottomSheet ref={bottomSheetRef} index={1} snapPoints={snapPoints} backgroundStyle={styles.sheetBg}>
        <View style={styles.sheetContent}>
          {/* Header with back button */}
          <View style={styles.headerRow}>
            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton} activeOpacity={0.8}>
              <Text style={styles.backIcon}>←</Text>
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Choose destination</Text>
            <View style={{ width: 44 }} />
          </View>

          {/* Pickup row (read-only) */}
          <View style={styles.locationRow}>
            <View style={[styles.dot, styles.pickupDot]} />
            <View style={styles.locationInfo}>
              <Text style={styles.locationLabel}>PICKUP</Text>
              <Text style={styles.locationText} numberOfLines={1}>Current Location</Text>
            </View>
          </View>

          <View style={styles.connector} />

          {/* Dropoff search input */}
          <View style={styles.locationRow}>
            <View style={[styles.dot, styles.dropoffDot]} />
            <TextInput
              style={styles.searchInput}
              placeholder="Where are you going?"
              placeholderTextColor={COLORS.textLight}
              value={search}
              onChangeText={handleSearchChange}
              autoFocus
            />
          </View>

          {/* Divider */}
          <View style={styles.divider} />

          {loading && <ActivityIndicator style={styles.loader} size="small" color={COLORS.brand} />}

          {/* Results */}
          <FlatList
            data={results}
            keyExtractor={(item) => item.id}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            renderItem={({ item }) => (
              <TouchableOpacity style={styles.resultRow} onPress={() => handleSelectPlace(item)} activeOpacity={0.7}>
                <View style={styles.resultIcon}>
                  <Text style={{ fontSize: 16 }}>📍</Text>
                </View>
                <View style={styles.resultInfo}>
                  <Text style={styles.resultTitle} numberOfLines={1}>{item.description}</Text>
                  {item.subtitle ? <Text style={styles.resultSubtitle} numberOfLines={1}>{item.subtitle}</Text> : null}
                </View>
              </TouchableOpacity>
            )}
            ListEmptyComponent={
              search.length >= 2 && !loading ? (
                <View style={styles.emptyState}>
                  <Text style={styles.emptyIcon}>🔍</Text>
                  <Text style={styles.emptyText}>No places found</Text>
                </View>
              ) : null
            }
          />
        </View>
      </BottomSheet>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.md,
  },
  headerTitle: {
    ...FONTS.h3,
    textAlign: 'center',
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.surfaceAlt,
    justifyContent: 'center',
    alignItems: 'center',
  },
  backIcon: { fontSize: 22, color: COLORS.text },
  sheetBg: { backgroundColor: COLORS.surface },
  sheetContent: {
    flex: 1,
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.sm,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.xs,
  },
  dot: {
    width: 14,
    height: 14,
    borderRadius: 7,
    borderWidth: 3,
    marginRight: SPACING.md,
  },
  pickupDot: {
    borderColor: COLORS.pickupGreen,
    backgroundColor: COLORS.successLight,
  },
  dropoffDot: {
    borderColor: COLORS.dropoffRed,
    backgroundColor: COLORS.errorLight,
  },
  locationInfo: { flex: 1 },
  locationLabel: {
    ...FONTS.small,
    fontSize: 10,
    letterSpacing: 1,
    color: COLORS.textLight,
  },
  locationText: {
    ...FONTS.bodyBold,
    fontSize: 15,
  },
  connector: {
    width: 2,
    height: 20,
    backgroundColor: COLORS.border,
    marginLeft: 6,
    marginVertical: 2,
  },
  searchInput: {
    flex: 1,
    backgroundColor: COLORS.surfaceAlt,
    paddingVertical: 12,
    paddingHorizontal: SPACING.md,
    borderRadius: RADIUS.md,
    fontSize: 16,
    color: COLORS.text,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.divider,
    marginVertical: SPACING.md,
  },
  loader: { marginVertical: SPACING.md },
  resultRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.divider,
  },
  resultIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.surfaceAlt,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.md,
  },
  resultInfo: { flex: 1 },
  resultTitle: {
    ...FONTS.bodyBold,
    fontSize: 15,
  },
  resultSubtitle: {
    ...FONTS.caption,
    marginTop: 2,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: SPACING.xl,
  },
  emptyIcon: { fontSize: 32, marginBottom: SPACING.sm },
  emptyText: {
    ...FONTS.caption,
    fontSize: 15,
  },
});

export default SearchDestinationScreen;
