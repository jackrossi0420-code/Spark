import React, { useState } from 'react';
import {
  View, Text, StyleSheet, SafeAreaView, ScrollView,
  TouchableOpacity, TextInput, ActivityIndicator, Alert, KeyboardAvoidingView, Platform,
} from 'react-native';
import { disputesAPI } from '../../services/api';
import { COLORS } from '../../constants/colors';
import { SIZES } from '../../constants/theme';

const DISPUTE_TYPES = [
  { value: 'payment_not_received', label: 'Payment Not Received' },
  { value: 'content_not_delivered', label: 'Content Not Delivered' },
  { value: 'quality_issue', label: 'Quality Issue' },
  { value: 'fraud', label: 'Fraud' },
  { value: 'breach_of_terms', label: 'Breach of Terms' },
  { value: 'other', label: 'Other' },
];

export default function DisputeScreen({ route, navigation }) {
  const { dealId } = route.params;
  const [type, setType] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    if (!type) return Alert.alert('Required', 'Please select a dispute type');
    if (!title.trim()) return Alert.alert('Required', 'Please enter a title');
    if (description.trim().length < 50) return Alert.alert('Required', 'Please provide at least 50 characters of description');

    Alert.alert(
      'Submit Dispute',
      'Once submitted, this deal will be paused pending admin review. Continue?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Submit',
          style: 'destructive',
          onPress: async () => {
            setLoading(true);
            try {
              await disputesAPI.createDispute({ dealId, type, title: title.trim(), description: description.trim() });
              Alert.alert('Dispute Submitted', 'Our team will review your case within 48 hours. You\'ll be notified of updates.', [
                { text: 'OK', onPress: () => navigation.goBack() },
              ]);
            } catch (err) {
              Alert.alert('Error', err.message);
            } finally {
              setLoading(false);
            }
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.back}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>File a Dispute</Text>
        <View style={{ width: 32 }} />
      </View>

      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <View style={styles.warningBox}>
            <Text style={styles.warningIcon}>⚠️</Text>
            <Text style={styles.warningText}>
              Filing a dispute will pause this deal and alert our admin team. Please only file if you've been unable to resolve the issue directly.
            </Text>
          </View>

          <View style={styles.section}>
            <Text style={styles.label}>Dispute Type *</Text>
            <View style={styles.typeGrid}>
              {DISPUTE_TYPES.map(t => (
                <TouchableOpacity
                  key={t.value}
                  style={[styles.typeOption, type === t.value && styles.typeOptionActive]}
                  onPress={() => setType(t.value)}
                >
                  <Text style={[styles.typeText, type === t.value && styles.typeTextActive]}>{t.label}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.label}>Title *</Text>
            <TextInput
              style={styles.input}
              value={title}
              onChangeText={setTitle}
              placeholder="Brief summary of the issue"
              placeholderTextColor="#888"
              maxLength={100}
            />
          </View>

          <View style={styles.section}>
            <Text style={styles.label}>Description * (min. 50 characters)</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              value={description}
              onChangeText={setDescription}
              placeholder="Provide detailed information about what happened, including dates, communications, and what you expected vs. what occurred..."
              placeholderTextColor="#888"
              multiline
              maxLength={2000}
            />
            <Text style={styles.charCount}>{description.length}/2000 (min 50)</Text>
          </View>

          <View style={styles.section}>
            <Text style={styles.label}>What happens next?</Text>
            <View style={styles.steps}>
              {[
                { n: '1', text: 'Deal is paused immediately' },
                { n: '2', text: 'Admin team reviews within 48 hours' },
                { n: '3', text: 'Both parties may be asked for evidence' },
                { n: '4', text: 'Admin issues final resolution' },
              ].map((step, i) => (
                <View key={i} style={styles.step}>
                  <View style={styles.stepNum}>
                    <Text style={styles.stepNumText}>{step.n}</Text>
                  </View>
                  <Text style={styles.stepText}>{step.text}</Text>
                </View>
              ))}
            </View>
          </View>

          <TouchableOpacity
            style={[styles.submitButton, loading && { opacity: 0.6 }]}
            onPress={submit}
            disabled={loading}
          >
            {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.submitText}>Submit Dispute</Text>}
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: SIZES.screenPadding, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  back: { fontSize: 24, color: COLORS.primary, fontWeight: '600', width: 32 },
  headerTitle: { fontSize: 17, fontWeight: '700', color: COLORS.primary },
  content: { padding: SIZES.screenPadding },
  warningBox: { flexDirection: 'row', backgroundColor: '#FFF3E0', borderRadius: SIZES.radiusMd, padding: 14, marginBottom: 24, gap: 12, borderLeftWidth: 3, borderLeftColor: '#FF8800' },
  warningIcon: { fontSize: 20 },
  warningText: { flex: 1, fontSize: 13, color: '#E65100', lineHeight: 20 },
  section: { marginBottom: 24 },
  label: { fontSize: 14, fontWeight: '600', color: COLORS.primary, marginBottom: 10 },
  typeGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  typeOption: { paddingHorizontal: 14, paddingVertical: 10, borderRadius: SIZES.radiusMd, borderWidth: 1.5, borderColor: COLORS.border, backgroundColor: COLORS.surface },
  typeOptionActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  typeText: { fontSize: 13, color: '#555', fontWeight: '500' },
  typeTextActive: { color: '#fff', fontWeight: '600' },
  input: { backgroundColor: COLORS.surface, borderWidth: 1.5, borderColor: COLORS.border, borderRadius: SIZES.radiusMd, paddingHorizontal: 14, paddingVertical: 13, fontSize: 15, color: COLORS.primary },
  textArea: { height: 140, textAlignVertical: 'top', paddingTop: 12 },
  charCount: { fontSize: 12, color: '#888', alignSelf: 'flex-end', marginTop: 6 },
  steps: { gap: 12 },
  step: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  stepNum: { width: 28, height: 28, borderRadius: 14, backgroundColor: COLORS.accent, alignItems: 'center', justifyContent: 'center' },
  stepNumText: { color: '#fff', fontSize: 14, fontWeight: '700' },
  stepText: { fontSize: 14, color: '#555', flex: 1 },
  submitButton: { backgroundColor: '#c62828', borderRadius: SIZES.radiusLg, paddingVertical: 16, alignItems: 'center', marginTop: 8 },
  submitText: { color: '#fff', fontSize: 17, fontWeight: '700' },
});
