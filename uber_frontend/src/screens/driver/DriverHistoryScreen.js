import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useIsFocused } from '@react-navigation/native';
import { getDriverHistory } from '../../api/rideApi';
import { COLORS, FONTS, SPACING, RADIUS } from '../../utils/constants';

const DriverHistoryScreen = ({ navigation }) => {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const isFocused = useIsFocused();

  useEffect(() => {
    if (isFocused) {
      (async () => {
        try {
          setLoading(true);
          const data = await getDriverHistory();
          setHistory(data);
        } catch (error) {
          console.warn("Failed to fetch ride history", error);
        } finally { setLoading(false); }
      })();
    }
  }, [isFocused]);

  const getStatusColor = (status) => {
    if (status === 'completed') return COLORS.success;
    if (status === 'cancelled') return COLORS.error;
    return COLORS.warning;
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn} activeOpacity={0.8}>
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Driving History</Text>
        <View style={{ width: 44 }} />
      </View>
      
      {/* Earnings Button */}
      <TouchableOpacity style={styles.earningsButton} onPress={() => navigation.navigate('Earnings')} activeOpacity={0.85}>
        <Text style={styles.earningsIcon}>💰</Text>
        <Text style={styles.earningsText}>View Earnings Dashboard</Text>
        <Text style={styles.earningsArrow}>→</Text>
      </TouchableOpacity>

      {loading ? (
        <ActivityIndicator size="large" color={COLORS.brand} style={{ marginTop: SPACING.xxl }} />
      ) : (
        <FlatList
          data={history}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => (
            <View style={styles.card}>
              <View style={styles.cardHeader}>
                <Text style={styles.cardDate}>
                  {new Date(item.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                </Text>
                <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) + '20' }]}>
                  <Text style={[styles.statusText, { color: getStatusColor(item.status) }]}>{item.status}</Text>
                </View>
              </View>
              {item.estimated_fare && (
                <Text style={styles.cardFare}>₹{parseFloat(item.estimated_fare).toFixed(0)}</Text>
              )}
            </View>
          )}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Text style={styles.emptyIcon}>🏍️</Text>
              <Text style={styles.emptyTitle}>No trips yet</Text>
              <Text style={styles.emptySubtitle}>Go online to start earning</Text>
            </View>
          }
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background, paddingTop: 50 },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: SPACING.lg, paddingVertical: SPACING.md,
    borderBottomWidth: 1, borderBottomColor: COLORS.divider,
  },
  backBtn: {
    width: 44, height: 44, borderRadius: 22, backgroundColor: COLORS.surface,
    justifyContent: 'center', alignItems: 'center',
  },
  backIcon: { fontSize: 22, color: COLORS.text },
  headerTitle: { ...FONTS.h3 },
  earningsButton: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.brand,
    marginHorizontal: SPACING.lg, marginTop: SPACING.md, padding: SPACING.md,
    borderRadius: RADIUS.md,
    shadowColor: COLORS.brand, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 4,
  },
  earningsIcon: { fontSize: 20, marginRight: SPACING.sm },
  earningsText: { ...FONTS.bodyBold, color: COLORS.textOnBrand, flex: 1 },
  earningsArrow: { fontSize: 20, color: COLORS.textOnBrand },
  listContent: { padding: SPACING.lg },
  card: {
    backgroundColor: COLORS.surface, borderRadius: RADIUS.lg, padding: SPACING.md,
    marginBottom: SPACING.md, shadowColor: COLORS.shadow, shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06, shadowRadius: 8, elevation: 2,
  },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cardDate: { ...FONTS.bodyBold, fontSize: 15 },
  statusBadge: { paddingVertical: 4, paddingHorizontal: SPACING.sm, borderRadius: RADIUS.full },
  statusText: { ...FONTS.small, fontWeight: '700', textTransform: 'capitalize' },
  cardFare: { ...FONTS.h3, marginTop: SPACING.sm },
  emptyState: { alignItems: 'center', paddingVertical: SPACING.xxl },
  emptyIcon: { fontSize: 48, marginBottom: SPACING.md },
  emptyTitle: { ...FONTS.h3, marginBottom: SPACING.xs },
  emptySubtitle: { ...FONTS.caption },
});

export default DriverHistoryScreen;
