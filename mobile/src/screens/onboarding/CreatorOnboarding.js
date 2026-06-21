import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, TextInput,
  SafeAreaView, ScrollView, ActivityIndicator, Alert,
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { useAuth } from '../../context/AuthContext';
import { COLORS } from '../../constants/colors';
import { SIZES } from '../../constants/theme';

const NICHES = ['fashion', 'beauty', 'fitness', 'food', 'travel', 'tech', 'gaming', 'lifestyle', 'parenting', 'finance', 'education', 'entertainment', 'sports', 'music', 'other'];
const STEPS = ['Welcome', 'Instagram', 'Niche', 'About', 'Done'];

export default function CreatorOnboarding() {
  const [step, setStep] = useState(0);
  const [form, setForm] = useState({
    instagramHandle: '', instagramUrl: '', followerCount: '',
    niche: 'lifestyle', bio: '', engagementRate: '',
  });
  const [loading, setLoading] = useState(false);
  const { completeOnboarding, user } = useAuth();

  const update = (field, value) => setForm(prev => ({ ...prev, [field]: value }));

  const nextStep = () => {
    if (step === 1 && !form.instagramHandle) return Alert.alert('Required', 'Please enter your Instagram handle');
    if (step === 1 && !form.followerCount) return Alert.alert('Required', 'Please enter your follower count');
    setStep(prev => prev + 1);
  };

  const handleFinish = async () => {
    if (!form.bio) return Alert.alert('Required', 'Please add a bio');
    setLoading(true);
    try {
      await completeOnboarding({
        ...form,
        followerCount: parseInt(form.followerCount) || 0,
        engagementRate: parseFloat(form.engagementRate) || 0,
        instagramUrl: form.instagramUrl || `https://instagram.com/${form.instagramHandle}`,
      });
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
            <Text style={styles.stepEmoji}>🎨</Text>
            <Text style={styles.stepTitle}>Welcome, {user?.firstName}!</Text>
            <Text style={styles.stepSubtitle}>
              Let's set up your creator profile. Brands will use this to find and evaluate you.
              A complete profile gets{' '}
              <Text style={styles.highlight}>3x more deal requests</Text>.
            </Text>
            <View style={styles.tipBox}>
              <Text style={styles.tipText}>💡 After setup, we'll automatically match you with brands in your niche.</Text>
            </View>
            <TouchableOpacity style={styles.primaryButton} onPress={nextStep}>
              <Text style={styles.primaryButtonText}>Set Up My Profile →</Text>
            </TouchableOpacity>
          </View>
        );

      case 1:
        return (
          <View style={styles.stepContent}>
            <Text style={styles.stepEmoji}>📱</Text>
            <Text style={styles.stepTitle}>Instagram Profile</Text>
            <Text style={styles.stepSubtitle}>Brands want to see your social presence.</Text>
            <View style={styles.form}>
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Instagram Handle *</Text>
                <View style={styles.handleInput}>
                  <Text style={styles.atSign}>@</Text>
                  <TextInput
                    style={[styles.input, { flex: 1, borderWidth: 0 }]}
                    value={form.instagramHandle}
                    onChangeText={v => update('instagramHandle', v)}
                    placeholder="yourhandle"
                    placeholderTextColor="#888"
                    autoCapitalize="none"
                  />
                </View>
              </View>
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Follower Count *</Text>
                <TextInput
                  style={styles.input}
                  value={form.followerCount}
                  onChangeText={v => update('followerCount', v)}
                  placeholder="e.g. 50000"
                  placeholderTextColor="#888"
                  keyboardType="number-pad"
                />
              </View>
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Average Engagement Rate (%)</Text>
                <TextInput
                  style={styles.input}
                  value={form.engagementRate}
                  onChangeText={v => update('engagementRate', v)}
                  placeholder="e.g. 3.5"
                  placeholderTextColor="#888"
                  keyboardType="decimal-pad"
                />
              </View>
            </View>
            <TouchableOpacity style={styles.primaryButton} onPress={nextStep}>
              <Text style={styles.primaryButtonText}>Continue →</Text>
            </TouchableOpacity>
          </View>
        );

      case 2:
        return (
          <View style={styles.stepContent}>
            <Text style={styles.stepEmoji}>🎯</Text>
            <Text style={styles.stepTitle}>Your Niche</Text>
            <Text style={styles.stepSubtitle}>This helps us match you with the right brands.</Text>
            <View style={styles.pickerContainer}>
              <Picker
                selectedValue={form.niche}
                onValueChange={v => update('niche', v)}
                style={styles.picker}
              >
                {NICHES.map(n => (
                  <Picker.Item key={n} label={n.charAt(0).toUpperCase() + n.slice(1)} value={n} />
                ))}
              </Picker>
            </View>
            <Text style={styles.nicheHint}>Selected: <Text style={styles.highlight}>{form.niche}</Text></Text>
            <TouchableOpacity style={styles.primaryButton} onPress={nextStep}>
              <Text style={styles.primaryButtonText}>Continue →</Text>
            </TouchableOpacity>
          </View>
        );

      case 3:
        return (
          <View style={styles.stepContent}>
            <Text style={styles.stepEmoji}>✍️</Text>
            <Text style={styles.stepTitle}>Tell Brands About You</Text>
            <Text style={styles.stepSubtitle}>Write a brief bio that showcases your personality and content style.</Text>
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Bio *</Text>
              <TextInput
                style={[styles.input, styles.bioInput]}
                value={form.bio}
                onChangeText={v => update('bio', v)}
                placeholder="I create engaging lifestyle content that resonates with millennials..."
                placeholderTextColor="#888"
                multiline
                maxLength={500}
              />
              <Text style={styles.charCount}>{form.bio.length}/500</Text>
            </View>
            <TouchableOpacity style={styles.primaryButton} onPress={handleFinish} disabled={loading}>
              {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.primaryButtonText}>Complete Setup ✓</Text>}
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
        {STEPS.slice(0, 4).map((s, i) => (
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
  stepSubtitle: { fontSize: 16, color: '#666', lineHeight: 24, marginBottom: 32 },
  highlight: { color: COLORS.accent, fontWeight: '600' },
  tipBox: { backgroundColor: '#FFF3E0', borderRadius: SIZES.radiusMd, padding: 16, marginBottom: 32, borderLeftWidth: 3, borderLeftColor: COLORS.accent },
  tipText: { color: '#E65100', fontSize: 14, lineHeight: 20 },
  form: { gap: 20, marginBottom: 32 },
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
  handleInput: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    borderRadius: SIZES.radiusMd,
    paddingHorizontal: 14,
  },
  atSign: { fontSize: 15, color: '#888', marginRight: 4 },
  pickerContainer: { backgroundColor: COLORS.surface, borderWidth: 1.5, borderColor: COLORS.border, borderRadius: SIZES.radiusMd, marginBottom: 16 },
  picker: { color: COLORS.primary },
  nicheHint: { fontSize: 14, color: '#666', marginBottom: 32 },
  bioInput: { height: 120, textAlignVertical: 'top', paddingTop: 12 },
  charCount: { fontSize: 12, color: '#888', alignSelf: 'flex-end' },
  primaryButton: {
    backgroundColor: COLORS.accent,
    borderRadius: SIZES.radiusLg,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 24,
  },
  primaryButtonText: { color: '#fff', fontSize: 17, fontWeight: '700' },
});
