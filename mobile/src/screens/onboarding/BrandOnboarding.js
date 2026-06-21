import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, TextInput,
  SafeAreaView, ScrollView, ActivityIndicator, Alert,
} from 'react-native';
import { useAuth } from '../../context/AuthContext';
import { COLORS } from '../../constants/colors';
import { SIZES } from '../../constants/theme';

const ALL_NICHES = ['fashion', 'beauty', 'fitness', 'food', 'travel', 'tech', 'gaming', 'lifestyle', 'parenting', 'finance', 'education', 'entertainment', 'sports', 'music'];
const BLOCKED_CATEGORIES = ['tobacco', 'alcohol', 'gambling', 'adult_content', 'weapons', 'pharmaceuticals', 'MLM'];

export default function BrandOnboarding() {
  const [step, setStep] = useState(0);
  const [form, setForm] = useState({
    industry: '', description: '', targetNiches: [], blockedCategories: [],
  });
  const [loading, setLoading] = useState(false);
  const { completeOnboarding, user } = useAuth();

  const toggleNiche = (niche) => {
    setForm(prev => ({
      ...prev,
      targetNiches: prev.targetNiches.includes(niche)
        ? prev.targetNiches.filter(n => n !== niche)
        : [...prev.targetNiches, niche],
    }));
  };

  const handleFinish = async () => {
    if (!form.description) return Alert.alert('Required', 'Please add a company description');
    if (form.targetNiches.length === 0) return Alert.alert('Required', 'Select at least one creator niche');
    setLoading(true);
    try {
      await completeOnboarding(form);
    } catch (err) {
      Alert.alert('Error', err.message);
    } finally {
      setLoading(false);
    }
  };

  const renderStep = () => {
    switch (step) {
      case 0:
        return (
          <View style={styles.stepContent}>
            <Text style={styles.stepEmoji}>🏢</Text>
            <Text style={styles.stepTitle}>Welcome, {user?.brandProfile?.companyName}!</Text>
            <Text style={styles.stepSubtitle}>
              Set up your brand profile so creators can find you and reach out with deal proposals.
            </Text>
            <View style={styles.tipBox}>
              <Text style={styles.tipText}>💡 On Spark, creators come to you. They'll browse your brand and request to collaborate.</Text>
            </View>
            <View style={styles.infoGrid}>
              {[
                { icon: '🎯', text: 'Creators reach out to you' },
                { icon: '💬', text: 'Review & approve requests' },
                { icon: '📹', text: 'They create content for you' },
                { icon: '💰', text: 'Pay upon completion' },
              ].map((item, i) => (
                <View key={i} style={styles.infoCard}>
                  <Text style={styles.infoIcon}>{item.icon}</Text>
                  <Text style={styles.infoCardText}>{item.text}</Text>
                </View>
              ))}
            </View>
            <TouchableOpacity style={styles.primaryButton} onPress={() => setStep(1)}>
              <Text style={styles.primaryButtonText}>Set Up Brand Profile →</Text>
            </TouchableOpacity>
          </View>
        );

      case 1:
        return (
          <View style={styles.stepContent}>
            <Text style={styles.stepEmoji}>📝</Text>
            <Text style={styles.stepTitle}>Describe Your Brand</Text>
            <View style={styles.form}>
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Industry</Text>
                <TextInput
                  style={styles.input}
                  value={form.industry}
                  onChangeText={v => setForm(p => ({ ...p, industry: v }))}
                  placeholder="e.g. Health & Wellness, Fashion, Tech"
                  placeholderTextColor="#888"
                />
              </View>
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Company Description *</Text>
                <TextInput
                  style={[styles.input, styles.bioInput]}
                  value={form.description}
                  onChangeText={v => setForm(p => ({ ...p, description: v }))}
                  placeholder="Tell creators what your brand is about, your values, and what kind of content you're looking for..."
                  placeholderTextColor="#888"
                  multiline
                  maxLength={500}
                />
                <Text style={styles.charCount}>{form.description.length}/500</Text>
              </View>
            </View>
            <TouchableOpacity style={styles.primaryButton} onPress={() => setStep(2)}>
              <Text style={styles.primaryButtonText}>Continue →</Text>
            </TouchableOpacity>
          </View>
        );

      case 2:
        return (
          <View style={styles.stepContent}>
            <Text style={styles.stepEmoji}>🎯</Text>
            <Text style={styles.stepTitle}>Target Creator Niches</Text>
            <Text style={styles.stepSubtitle}>Select the niches you want creators to be in. This powers our matching.</Text>
            <View style={styles.nicheGrid}>
              {ALL_NICHES.map(niche => (
                <TouchableOpacity
                  key={niche}
                  style={[styles.nicheChip, form.targetNiches.includes(niche) && styles.nicheChipActive]}
                  onPress={() => toggleNiche(niche)}
                >
                  <Text style={[styles.nicheChipText, form.targetNiches.includes(niche) && styles.nicheChipTextActive]}>
                    {niche.charAt(0).toUpperCase() + niche.slice(1)}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            <Text style={styles.selectedCount}>{form.targetNiches.length} niches selected</Text>
            <TouchableOpacity style={styles.primaryButton} onPress={() => setStep(3)}>
              <Text style={styles.primaryButtonText}>Continue →</Text>
            </TouchableOpacity>
          </View>
        );

      case 3:
        return (
          <View style={styles.stepContent}>
            <Text style={styles.stepEmoji}>🚫</Text>
            <Text style={styles.stepTitle}>Content Restrictions</Text>
            <Text style={styles.stepSubtitle}>Block categories you don't want associated with your brand.</Text>
            <View style={styles.nicheGrid}>
              {BLOCKED_CATEGORIES.map(cat => (
                <TouchableOpacity
                  key={cat}
                  style={[styles.nicheChip, styles.blockChip, form.blockedCategories.includes(cat) && styles.blockChipActive]}
                  onPress={() => setForm(p => ({
                    ...p,
                    blockedCategories: p.blockedCategories.includes(cat)
                      ? p.blockedCategories.filter(c => c !== cat)
                      : [...p.blockedCategories, cat],
                  }))}
                >
                  <Text style={[styles.nicheChipText, form.blockedCategories.includes(cat) && { color: '#fff' }]}>
                    {cat.replace('_', ' ')}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            <TouchableOpacity style={styles.primaryButton} onPress={handleFinish} disabled={loading}>
              {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.primaryButtonText}>Launch My Brand Profile ✓</Text>}
            </TouchableOpacity>
          </View>
        );

      default:
        return null;
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.progressBar}>
        {[0, 1, 2, 3].map(i => (
          <View key={i} style={[styles.progressDot, i <= step && styles.progressDotActive]} />
        ))}
      </View>
      <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
        {renderStep()}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  progressBar: { flexDirection: 'row', justifyContent: 'center', gap: 8, padding: 20 },
  progressDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: COLORS.border },
  progressDotActive: { backgroundColor: COLORS.accent, width: 24 },
  scrollContent: { flexGrow: 1, padding: SIZES.screenPadding },
  stepContent: { flex: 1, paddingTop: 20 },
  stepEmoji: { fontSize: 48, marginBottom: 16 },
  stepTitle: { fontSize: 28, fontWeight: '700', color: COLORS.primary, marginBottom: 8 },
  stepSubtitle: { fontSize: 16, color: '#666', lineHeight: 24, marginBottom: 24 },
  tipBox: { backgroundColor: '#FFF3E0', borderRadius: SIZES.radiusMd, padding: 16, marginBottom: 24, borderLeftWidth: 3, borderLeftColor: COLORS.accent },
  tipText: { color: '#E65100', fontSize: 14, lineHeight: 20 },
  infoGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginBottom: 32 },
  infoCard: { width: '47%', backgroundColor: COLORS.surface, borderRadius: SIZES.radiusMd, padding: 16, alignItems: 'center' },
  infoIcon: { fontSize: 28, marginBottom: 8 },
  infoCardText: { fontSize: 13, color: COLORS.primary, textAlign: 'center', fontWeight: '500' },
  form: { gap: 20, marginBottom: 24 },
  inputGroup: { gap: 8 },
  label: { fontSize: 14, fontWeight: '600', color: COLORS.primary },
  input: {
    backgroundColor: COLORS.surface,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    borderRadius: SIZES.radiusMd,
    paddingHorizontal: 14,
    paddingVertical: 13,
    fontSize: 15,
    color: COLORS.primary,
  },
  bioInput: { height: 120, textAlignVertical: 'top', paddingTop: 12 },
  charCount: { fontSize: 12, color: '#888', alignSelf: 'flex-end' },
  nicheGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 20 },
  nicheChip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: SIZES.radiusFull, borderWidth: 1.5, borderColor: COLORS.border, backgroundColor: COLORS.surface },
  nicheChipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  nicheChipText: { fontSize: 13, color: COLORS.primary, fontWeight: '500' },
  nicheChipTextActive: { color: '#fff' },
  blockChip: { borderColor: '#ffcdd2', backgroundColor: '#fff5f5' },
  blockChipActive: { backgroundColor: '#c62828', borderColor: '#c62828' },
  selectedCount: { fontSize: 13, color: '#888', marginBottom: 16 },
  primaryButton: {
    backgroundColor: COLORS.accent,
    borderRadius: SIZES.radiusLg,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 16,
  },
  primaryButtonText: { color: '#fff', fontSize: 17, fontWeight: '700' },
});
