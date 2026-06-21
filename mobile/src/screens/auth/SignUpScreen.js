import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, TextInput,
  SafeAreaView, ScrollView, ActivityIndicator, Alert, KeyboardAvoidingView, Platform,
} from 'react-native';
import { useAuth } from '../../context/AuthContext';
import { COLORS } from '../../constants/colors';
import { SIZES } from '../../constants/theme';

export default function SignUpScreen({ navigation }) {
  const [userType, setUserType] = useState('creator');
  const [form, setForm] = useState({
    firstName: '', lastName: '', email: '', password: '',
    companyName: '', website: '',
  });
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [agreedToPrivacy, setAgreedToPrivacy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();

  const update = (field, value) => setForm(prev => ({ ...prev, [field]: value }));

  const handleSignUp = async () => {
    if (!form.firstName || !form.lastName || !form.email || !form.password) {
      return Alert.alert('Error', 'Please fill in all required fields');
    }
    if (form.password.length < 8) {
      return Alert.alert('Error', 'Password must be at least 8 characters');
    }
    if (!agreedToTerms || !agreedToPrivacy) {
      return Alert.alert('Error', 'You must agree to our Terms of Service and Privacy Policy');
    }
    if (userType === 'brand' && (!form.companyName || !form.website)) {
      return Alert.alert('Error', 'Company name and website are required for brands');
    }

    setLoading(true);
    try {
      await register({
        ...form,
        userType,
        agreedToTerms: 'true',
        agreedToPrivacy: 'true',
      });
    } catch (err) {
      Alert.alert('Sign Up Failed', err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
            <Text style={styles.backText}>← Back</Text>
          </TouchableOpacity>

          <Text style={styles.title}>Create Account</Text>
          <Text style={styles.subtitle}>Join the Spark marketplace</Text>

          <View style={styles.typeSelector}>
            {['creator', 'brand'].map(type => (
              <TouchableOpacity
                key={type}
                style={[styles.typeButton, userType === type && styles.typeButtonActive]}
                onPress={() => setUserType(type)}
              >
                <Text style={[styles.typeButtonText, userType === type && styles.typeButtonTextActive]}>
                  {type === 'creator' ? '🎨 Creator' : '🏢 Brand'}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {userType === 'brand' && (
            <View style={styles.infoBox}>
              <Text style={styles.infoText}>⚠️ Brands must have a website to register on Spark.</Text>
            </View>
          )}

          <View style={styles.form}>
            <View style={styles.row}>
              <View style={[styles.inputGroup, { flex: 1 }]}>
                <Text style={styles.label}>First Name *</Text>
                <TextInput style={styles.input} value={form.firstName} onChangeText={v => update('firstName', v)} placeholder="John" placeholderTextColor="#888" />
              </View>
              <View style={{ width: 12 }} />
              <View style={[styles.inputGroup, { flex: 1 }]}>
                <Text style={styles.label}>Last Name *</Text>
                <TextInput style={styles.input} value={form.lastName} onChangeText={v => update('lastName', v)} placeholder="Doe" placeholderTextColor="#888" />
              </View>
            </View>

            {userType === 'brand' && (
              <>
                <View style={styles.inputGroup}>
                  <Text style={styles.label}>Company Name *</Text>
                  <TextInput style={styles.input} value={form.companyName} onChangeText={v => update('companyName', v)} placeholder="Your Company Inc." placeholderTextColor="#888" />
                </View>
                <View style={styles.inputGroup}>
                  <Text style={styles.label}>Website *</Text>
                  <TextInput style={styles.input} value={form.website} onChangeText={v => update('website', v)} placeholder="https://yourcompany.com" placeholderTextColor="#888" keyboardType="url" autoCapitalize="none" />
                </View>
              </>
            )}

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Email *</Text>
              <TextInput style={styles.input} value={form.email} onChangeText={v => update('email', v)} placeholder="your@email.com" placeholderTextColor="#888" keyboardType="email-address" autoCapitalize="none" />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Password *</Text>
              <View style={styles.passwordRow}>
                <TextInput
                  style={[styles.input, { flex: 1, borderWidth: 0 }]}
                  value={form.password}
                  onChangeText={v => update('password', v)}
                  placeholder="Min. 8 characters"
                  placeholderTextColor="#888"
                  secureTextEntry={!showPassword}
                />
                <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={{ padding: 8 }}>
                  <Text>{showPassword ? '🙈' : '👁'}</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>

          <View style={styles.agreements}>
            <TouchableOpacity style={styles.checkRow} onPress={() => setAgreedToTerms(!agreedToTerms)}>
              <View style={[styles.checkbox, agreedToTerms && styles.checkboxChecked]}>
                {agreedToTerms && <Text style={styles.checkmark}>✓</Text>}
              </View>
              <Text style={styles.checkText}>
                I agree to the{' '}
                <Text style={styles.checkLink} onPress={() => navigation.navigate('Terms')}>Terms of Service</Text>
              </Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.checkRow} onPress={() => setAgreedToPrivacy(!agreedToPrivacy)}>
              <View style={[styles.checkbox, agreedToPrivacy && styles.checkboxChecked]}>
                {agreedToPrivacy && <Text style={styles.checkmark}>✓</Text>}
              </View>
              <Text style={styles.checkText}>
                I agree to the{' '}
                <Text style={styles.checkLink} onPress={() => navigation.navigate('Privacy')}>Privacy Policy</Text>
              </Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={[styles.signupButton, loading && { opacity: 0.6 }]}
            onPress={handleSignUp}
            disabled={loading}
          >
            {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.signupButtonText}>Create Account</Text>}
          </TouchableOpacity>

          <View style={styles.footer}>
            <Text style={styles.footerText}>Already have an account? </Text>
            <TouchableOpacity onPress={() => navigation.navigate('Login')}>
              <Text style={styles.footerLink}>Sign In</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { flexGrow: 1, padding: SIZES.screenPadding, paddingTop: 12 },
  backButton: { marginBottom: 20 },
  backText: { color: COLORS.accent, fontSize: 16, fontWeight: '500' },
  title: { fontSize: 28, fontWeight: '700', color: COLORS.primary, marginBottom: 6 },
  subtitle: { fontSize: 15, color: '#666', marginBottom: 24 },
  typeSelector: { flexDirection: 'row', backgroundColor: COLORS.surface, borderRadius: SIZES.radiusMd, padding: 4, marginBottom: 20 },
  typeButton: { flex: 1, paddingVertical: 12, borderRadius: SIZES.radiusSm, alignItems: 'center' },
  typeButtonActive: { backgroundColor: COLORS.primary },
  typeButtonText: { fontSize: 15, color: '#666', fontWeight: '600' },
  typeButtonTextActive: { color: '#fff' },
  infoBox: { backgroundColor: '#FFF3E0', borderRadius: SIZES.radiusMd, padding: 12, marginBottom: 16, borderLeftWidth: 3, borderLeftColor: COLORS.accent },
  infoText: { color: '#E65100', fontSize: 13 },
  form: { gap: 16, marginBottom: 24 },
  row: { flexDirection: 'row' },
  inputGroup: { gap: 6 },
  label: { fontSize: 13, fontWeight: '600', color: COLORS.primary },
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
  passwordRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    borderRadius: SIZES.radiusMd,
    paddingHorizontal: 14,
  },
  agreements: { gap: 12, marginBottom: 24 },
  checkRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  checkbox: { width: 22, height: 22, borderRadius: 4, borderWidth: 2, borderColor: COLORS.border, alignItems: 'center', justifyContent: 'center' },
  checkboxChecked: { backgroundColor: COLORS.accent, borderColor: COLORS.accent },
  checkmark: { color: '#fff', fontSize: 14, fontWeight: '700' },
  checkText: { flex: 1, fontSize: 13, color: '#555' },
  checkLink: { color: COLORS.accent, fontWeight: '600' },
  signupButton: {
    backgroundColor: COLORS.accent,
    borderRadius: SIZES.radiusLg,
    paddingVertical: 16,
    alignItems: 'center',
    marginBottom: 20,
  },
  signupButtonText: { color: '#fff', fontSize: 17, fontWeight: '700' },
  footer: { flexDirection: 'row', justifyContent: 'center' },
  footerText: { color: '#666', fontSize: 15 },
  footerLink: { color: COLORS.accent, fontSize: 15, fontWeight: '600' },
});
