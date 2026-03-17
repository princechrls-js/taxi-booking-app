import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView, TextInput, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import useRideStore from '../../store/rideStore';
import { rateRide } from '../../api/rideApi';
import { COLORS, FONTS, SPACING, RADIUS } from '../../utils/constants';

const QUICK_TAGS = [
  { emoji: '🛡️', label: 'Safe ride' },
  { emoji: '🧹', label: 'Clean car' },
  { emoji: '💬', label: 'Great chat' },
  { emoji: '🎵', label: 'Good music' },
  { emoji: '⏱️', label: 'On time' },
  { emoji: '🗺️', label: 'Best route' },
];

const RATING_LABELS = ['', 'Poor', 'Okay', 'Good', 'Great', 'Excellent!'];

const showAlert = (title, msg) => {
  if (Platform.OS === 'web') window.alert(`${title}\n${msg}`);
  else { const { Alert } = require('react-native'); Alert.alert(title, msg); }
};

const RateDriverScreen = ({ navigation }) => {
  const { currentRide, clearRide } = useRideStore();
  const [rating, setRating] = useState(0);
  const [review, setReview] = useState('');
  const [selectedTags, setSelectedTags] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const toggleTag = (label) => {
    setSelectedTags((prev) =>
      prev.includes(label) ? prev.filter((t) => t !== label) : [...prev, label]
    );
  };

  const handleSubmit = async () => {
    if (rating === 0) return;
    setSubmitting(true);
    try {
      const fullReview = [
        selectedTags.length > 0 ? selectedTags.join(', ') : '',
        review,
      ].filter(Boolean).join(' — ');
      
      if (currentRide?.id) {
        await rateRide(currentRide.id, rating, fullReview);
      }
      setSubmitted(true);
    } catch (error) {
      showAlert('Error', 'Failed to submit rating. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleFinish = () => {
    clearRide();
    navigation.navigate('Home');
  };

  // ── Thank you screen ──
  if (submitted) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.webWrapper}>
          <View style={styles.thankYouContent}>
            <View style={styles.thankYouCircle}>
              <Text style={styles.thankYouEmoji}>🎉</Text>
            </View>
            <Text style={styles.thankYouTitle}>Thanks for rating!</Text>
            <Text style={styles.thankYouSubtitle}>Your feedback helps us improve.</Text>

            <View style={styles.starsDisplayRow}>
              {[1, 2, 3, 4, 5].map((s) => (
                <Ionicons key={s} name={s <= rating ? 'star' : 'star-outline'} size={32} color={s <= rating ? '#f1c40f' : '#ddd'} />
              ))}
            </View>

            <TouchableOpacity style={styles.doneButton} onPress={handleFinish} activeOpacity={0.85}>
              <Text style={styles.doneText}>Done</Text>
            </TouchableOpacity>
          </View>
        </View>
      </SafeAreaView>
    );
  }

  // ── Rating screen ──
  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.scrollContentContainer} showsVerticalScrollIndicator={false}>
          <View style={styles.webWrapper}>
            {/* Header */}
            <View style={styles.driverSection}>
              <View style={styles.avatarLarge}>
                <Ionicons name="person" size={48} color={COLORS.textLight} />
              </View>
              <Text style={styles.driverName}>Your Captain</Text>
            </View>

            <Text style={styles.title}>How was your ride?</Text>

            {/* Star rating */}
            <View style={styles.starsContainer}>
              {[1, 2, 3, 4, 5].map((star) => (
                <TouchableOpacity key={star} onPress={() => setRating(star)} activeOpacity={0.7}>
                  <Ionicons
                    name={star <= rating ? 'star' : 'star-outline'}
                    size={52}
                    color={star <= rating ? '#f1c40f' : '#ddd'}
                    style={{ marginHorizontal: 4 }}
                  />
                </TouchableOpacity>
              ))}
            </View>
            {rating > 0 && (
              <Text style={styles.ratingLabel}>{RATING_LABELS[rating]}</Text>
            )}

            {/* Quick tags */}
            {rating > 0 && (
              <View style={styles.tagsSection}>
                <Text style={styles.tagsTitle}>What did you like?</Text>
                <View style={styles.tagsGrid}>
                  {QUICK_TAGS.map((tag) => {
                    const isActive = selectedTags.includes(tag.label);
                    return (
                      <TouchableOpacity
                        key={tag.label}
                        style={[styles.tagChip, isActive && styles.tagChipActive]}
                        onPress={() => toggleTag(tag.label)}
                        activeOpacity={0.7}
                      >
                        <Text style={styles.tagEmoji}>{tag.emoji}</Text>
                        <Text style={[styles.tagLabel, isActive && styles.tagLabelActive]}>{tag.label}</Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>
            )}

            {/* Comment */}
            {rating > 0 && (
              <View style={styles.inputContainer}>
                <TextInput
                  style={styles.input}
                  placeholder="Add a comment (optional)..."
                  placeholderTextColor="#999"
                  multiline
                  numberOfLines={3}
                  value={review}
                  onChangeText={setReview}
                />
              </View>
            )}
          </View>
        </ScrollView>

        {/* Footer */}
        <View style={styles.footerWrapper}>
          <View style={styles.webWrapper}>
            <View style={styles.footer}>
              <TouchableOpacity
                style={[styles.submitButton, rating === 0 && styles.submitDisabled]}
                onPress={handleSubmit}
                disabled={rating === 0 || submitting}
                activeOpacity={0.85}
              >
                <Text style={styles.submitText}>
                  {submitting ? 'Submitting...' : rating === 0 ? 'Tap a star to rate' : `Submit ${rating}★ Rating`}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.skipButton} onPress={handleFinish}>
                <Text style={styles.skipText}>Skip</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  scrollContentContainer: { flexGrow: 1, alignItems: 'center' }, // Changed from 'content' to avoid conflict
  webWrapper: { width: '100%', maxWidth: 500, alignSelf: 'center' }, // Added for web centering

  // Driver section
  driverSection: { alignItems: 'center', marginBottom: SPACING.md, marginTop: SPACING.xl },
  avatarLarge: {
    width: 88, height: 88, borderRadius: 44,
    backgroundColor: COLORS.surfaceAlt, justifyContent: 'center', alignItems: 'center',
    marginBottom: SPACING.sm, borderWidth: 3, borderColor: COLORS.brand,
  },
  driverName: { ...FONTS.h3, color: COLORS.textSecondary },

  title: { ...FONTS.h1, fontSize: 26, marginBottom: SPACING.lg, textAlign: 'center' },

  // Stars
  starsContainer: { flexDirection: 'row', justifyContent: 'center', marginBottom: SPACING.sm },
  ratingLabel: {
    ...FONTS.bodyBold, fontSize: 18, color: COLORS.brand,
    marginBottom: SPACING.lg, textAlign: 'center',
  },

  // Tags
  tagsSection: { width: '100%', marginBottom: SPACING.lg },
  tagsTitle: { ...FONTS.bodyBold, marginBottom: SPACING.sm },
  tagsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  tagChip: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: COLORS.surfaceAlt, borderRadius: RADIUS.full,
    paddingHorizontal: 14, paddingVertical: 8,
    borderWidth: 1.5, borderColor: COLORS.border,
  },
  tagChipActive: {
    backgroundColor: COLORS.brandLight, borderColor: COLORS.brand,
  },
  tagEmoji: { fontSize: 16, marginRight: 6 },
  tagLabel: { ...FONTS.body, fontSize: 13, color: COLORS.textSecondary },
  tagLabelActive: { color: COLORS.brand, fontWeight: '700' },

  // Comment input
  inputContainer: { width: '100%' },
  input: {
    backgroundColor: COLORS.surface, borderWidth: 1, borderColor: COLORS.border,
    borderRadius: RADIUS.lg, padding: SPACING.md, height: 90,
    textAlignVertical: 'top', ...FONTS.body, fontSize: 14,
  },

  // Footer
  footer: { padding: SPACING.lg, borderTopWidth: 1, borderTopColor: COLORS.border, backgroundColor: COLORS.surface },
  submitButton: {
    backgroundColor: COLORS.brand, paddingVertical: 16,
    borderRadius: RADIUS.md, alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  submitDisabled: { backgroundColor: COLORS.borderDark },
  submitText: { ...FONTS.button, color: '#fff', fontSize: 17 },
  skipButton: { alignItems: 'center', paddingVertical: SPACING.sm },
  skipText: { ...FONTS.bodyBold, color: COLORS.textLight, fontSize: 14 },

  // Thank you
  thankYouContent: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: SPACING.xl },
  thankYouCircle: {
    width: 100, height: 100, borderRadius: 50,
    backgroundColor: COLORS.brandLight, justifyContent: 'center', alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  thankYouEmoji: { fontSize: 48 },
  thankYouTitle: { ...FONTS.h1, marginBottom: SPACING.xs },
  thankYouSubtitle: { ...FONTS.body, color: COLORS.textLight, marginBottom: SPACING.xl },
  starsDisplayRow: { flexDirection: 'row', marginBottom: SPACING.xxl, gap: 4 },
  doneButton: {
    backgroundColor: COLORS.brand, paddingVertical: 16, paddingHorizontal: 48,
    borderRadius: RADIUS.md,
  },
  doneText: { ...FONTS.button, color: '#fff', fontSize: 17 },
});

export default RateDriverScreen;
