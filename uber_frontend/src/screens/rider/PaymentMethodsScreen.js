import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView, FlatList } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, FONTS, SPACING, RADIUS } from '../../utils/constants';

const PaymentMethodsScreen = ({ navigation }) => {
  const paymentMethods = [
    { id: '1', type: 'Credit Card', details: '**** **** **** 4242', icon: 'card-outline', isDefault: true },
    { id: '2', type: 'PayPal', details: 'user@example.com', icon: 'logo-paypal', isDefault: false },
    { id: '3', type: 'Cash', details: 'Pay when journey ends', icon: 'cash-outline', isDefault: false },
  ];

  const renderItem = ({ item }) => (
    <View style={styles.methodCard}>
      <View style={styles.methodLeft}>
        <Ionicons name={item.icon} size={28} color="#000" />
        <View style={styles.methodDetails}>
          <Text style={styles.methodType}>{item.type}</Text>
          <Text style={styles.methodText}>{item.details}</Text>
        </View>
      </View>
      {item.isDefault && (
        <View style={styles.defaultBadge}>
          <Text style={styles.defaultText}>Default</Text>
        </View>
      )}
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#000" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Payment Methods</Text>
        <View style={{ width: 24 }} />
      </View>

      <FlatList
        data={paymentMethods}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        ListFooterComponent={
          <TouchableOpacity style={styles.addButton}>
            <Ionicons name="add" size={24} color="#27ae60" />
            <Text style={styles.addButtonText}>Add Payment Method</Text>
          </TouchableOpacity>
        }
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    backgroundColor: COLORS.surface,
  },
  headerTitle: {
    ...FONTS.h3,
  },
  backButton: {
    padding: 5,
  },
  listContent: {
    padding: SPACING.lg,
  },
  methodCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    marginBottom: SPACING.md,
    backgroundColor: COLORS.surface,
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 5,
    elevation: 2,
  },
  methodLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  methodDetails: {
    marginLeft: SPACING.md,
  },
  methodType: {
    ...FONTS.bodyBold,
    marginBottom: 2,
  },
  methodText: {
    ...FONTS.caption,
  },
  defaultBadge: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: RADIUS.sm,
  },
  defaultText: {
    color: COLORS.textWhite,
    ...FONTS.small,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.md,
    marginTop: SPACING.sm,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: COLORS.success,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.successLight,
  },
  addButtonText: {
    marginLeft: SPACING.sm,
    ...FONTS.bodyBold,
    color: COLORS.success,
  },
});

export default PaymentMethodsScreen;
