import React, { useState } from 'react';
import {
  View, Text, StyleSheet, SafeAreaView, ScrollView,
  TouchableOpacity, TextInput, ActivityIndicator, Alert,
} from 'react-native';
import { ratingsAPI } from '../../services/api';
import { COLORS } from '../../constants/colors';
import { SIZES } from '../../constants/theme';

const CATEGORIES = [
  { key: 'communication', label: 'Communication' },
  { key: 'professionalism', label: 'Professionalism' },
  { key: 'deliverables', label: 'Deliverables' },
  { key: 'timeliness', label: 'Timeliness' },
];

const StarRating = ({ value, onChange, size = 32 }) => (
  <View style={{ flexDirection: 'row', gap: 6 }}>
    {[1, 2, 3, 4, 5].map(star => (
      <TouchableOpacity key={star} onPress={() => onChange(star)}>
        <Text style={{ fontSize: size, color: star <= value ? '#FFB300' : '#DDD' }}>★</Text>
      </TouchableOpacity>
    ))}
  </View>
);

export default function RatingScreen({ route, navigation }) {
  const { dealId, rateeId } = route.params;
  const [score, setScore] = useState(0);
  const [categories, setCategories] = useState({ communication: 0, professionalism: 0, deliverables: 0, timeliness: 0 });
  const [review, setReview] = useState('');
  const [loading, setLoading] = useState(false);

  const setCatScore = (cat, val) => setCategories(prev => ({ ...prev, [cat]: val }));

  const submit = async () => {
    if (score === 0) return Alert.alert('Required', 'Please select an overall rating');
    setLoading(true);
    try {
      await ratingsAPI.createRating({ dealId, score, categories, review: review.trim() || undefined });
      Alert.alert('Rating Submitted!', 'Thank you for your feedback. You earned 10 loyalty points! 🏆', [
        { text: 'Great!', onPress: () => navigation.goBack() },
      ]);
    } catch (err) {
      Alert.alert('Error', err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.back}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Rate Your Experience</Text>
        <View style={{ width: 32 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.overallSection}>
          <Text style={styles.overallTitle}>Overall Rating</Text>
          <Text style={styles.overallSubtitle}>How was your overall experience?</Text>
          <StarRating value={score} onChange={setScore} size={44} />
          {score > 0 && (
            <Text style={styles.scoreLabel}>
              {['', 'Poor', 'Fair', 'Good', 'Great', 'Excellent!'][score]}
            </Text>
          )}
        </View>

        <View style={styles.categoriesSection}>
          <Text style={styles.sectionTitle}>Rate by Category</Text>
          {CATEGORIES.map(cat => (
            <View key={cat.key} style={styles.catRow}>
              <Text style={styles.catLabel}>{cat.label}</Text>
              <StarRating value={categories[cat.key]} onChange={(v) => setCatScore(cat.key, v)} size={24} />
            </View>
          ))}
        </View>

        <View style={styles.reviewSection}>
          <Text style={styles.sectionTitle}>Written Review (Optional)</Text>
          <TextInput
            style={styles.reviewInput}
            value={review}
            onChangeText={setReview}
            placeholder="Share your experience with the community..."
            placeholderTextColor="#888"
            multiline
            maxLength={500}
          />
          <Text style={styles.charCount}>{review.length}/500</Text>
        </View>

        <View style={styles.loyaltyNote}>
          <Text style={styles.loyaltyIcon}>🏆</Text>
          <Text style={styles.loyaltyText}>You'll earn 10 loyalty points for submitting this review!</Text>
        </View>

        <TouchableOpacity
          style={[styles.submitButton, (loading || score === 0) && { opacity: 0.5 }]}
          onPress={submit}
          disabled={loading || score === 0}
        >
          {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.submitText}>Submit Rating</Text>}
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: SIZES.screenPadding, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  back: { fontSize: 24, color: COLORS.primary, fontWeight: '600', width: 32 },
  headerTitle: { fontSize: 17, fontWeight: '700', color: COLORS.primary },
  content: { padding: SIZES.screenPadding },
  overallSection: { alignItems: 'center', paddingVertical: 32, marginBottom: 8 },
  overallTitle: { fontSize: 22, fontWeight: '700', color: COLORS.primary, marginBottom: 6 },
  overallSubtitle: { fontSize: 14, color: '#888', marginBottom: 20 },
  scoreLabel: { marginTop: 10, fontSize: 16, fontWeight: '700', color: COLORS.accent },
  categoriesSection: { marginBottom: 24 },
  sectionTitle: { fontSize: 17, fontWeight: '700', color: COLORS.primary, marginBottom: 16 },
  catRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  catLabel: { fontSize: 15, color: COLORS.primary, fontWeight: '500' },
  reviewSection: { marginBottom: 20 },
  reviewInput: { backgroundColor: COLORS.surface, borderWidth: 1.5, borderColor: COLORS.border, borderRadius: SIZES.radiusMd, paddingHorizontal: 14, paddingVertical: 12, fontSize: 15, color: COLORS.primary, height: 100, textAlignVertical: 'top' },
  charCount: { fontSize: 12, color: '#888', alignSelf: 'flex-end', marginTop: 6 },
  loyaltyNote: { flexDirection: 'row', backgroundColor: '#FFF3E0', borderRadius: SIZES.radiusMd, padding: 14, marginBottom: 24, gap: 10, alignItems: 'center' },
  loyaltyIcon: { fontSize: 24 },
  loyaltyText: { flex: 1, fontSize: 14, color: '#E65100', fontWeight: '500' },
  submitButton: { backgroundColor: COLORS.accent, borderRadius: SIZES.radiusLg, paddingVertical: 16, alignItems: 'center' },
  submitText: { color: '#fff', fontSize: 17, fontWeight: '700' },
});
