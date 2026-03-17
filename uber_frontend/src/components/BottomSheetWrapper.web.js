import React from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { COLORS, RADIUS } from '../utils/constants';

/**
 * Web fallback for @gorhom/bottom-sheet.
 * Renders a Rapido-style fixed-bottom panel with rounded top corners,
 * a drag handle indicator, and elevated shadow.
 */
const BottomSheetWrapper = React.forwardRef(({ children, snapPoints, backgroundStyle, index = 0, ...props }, ref) => {
  const height = snapPoints && snapPoints.length > 0 ? snapPoints[Math.min(index, snapPoints.length - 1)] : '30%';

  return (
    <View style={[styles.container, { height }, backgroundStyle]}>
      <View style={styles.handleBar} />
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {children}
      </ScrollView>
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: COLORS.surface,
    borderTopLeftRadius: RADIUS.xl,
    borderTopRightRadius: RADIUS.xl,
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 12,
    zIndex: 100,
  },
  handleBar: {
    width: 36,
    height: 4,
    backgroundColor: COLORS.border,
    borderRadius: 2,
    alignSelf: 'center',
    marginTop: 10,
    marginBottom: 6,
  },
  scrollContent: {
    paddingBottom: 20,
  }
});

export default BottomSheetWrapper;
