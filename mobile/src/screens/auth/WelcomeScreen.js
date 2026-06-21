import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView, StatusBar } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS } from '../../constants/colors';
import { SIZES, TYPOGRAPHY } from '../../constants/theme';

export default function WelcomeScreen({ navigation }) {
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />
      <LinearGradient colors={['#000000', '#1a1a1a']} style={styles.gradient}>
        <View style={styles.header}>
          <Text style={styles.logo}>⚡</Text>
          <Text style={styles.logoText}>SPARK</Text>
          <Text style={styles.tagline}>Where Creators Meet Brands</Text>
        </View>

        <View style={styles.features}>
          {[
            { icon: '🤝', text: 'Smart matching based on your niche' },
            { icon: '💬', text: 'Real-time messaging & deal tracking' },
            { icon: '💰', text: 'Get paid for your creativity' },
            { icon: '⭐', text: 'Build your reputation & grow' },
          ].map((item, i) => (
            <View key={i} style={styles.featureRow}>
              <Text style={styles.featureIcon}>{item.icon}</Text>
              <Text style={styles.featureText}>{item.text}</Text>
            </View>
          ))}
        </View>

        <View style={styles.actions}>
          <TouchableOpacity style={styles.primaryButton} onPress={() => navigation.navigate('SignUp')}>
            <Text style={styles.primaryButtonText}>Get Started</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.secondaryButton} onPress={() => navigation.navigate('Login')}>
            <Text style={styles.secondaryButtonText}>I already have an account</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.legal}>
          <Text style={styles.legalText}>
            By continuing, you agree to our{' '}
            <Text style={styles.legalLink} onPress={() => navigation.navigate('Terms')}>Terms of Service</Text>
            {' '}and{' '}
            <Text style={styles.legalLink} onPress={() => navigation.navigate('Privacy')}>Privacy Policy</Text>
          </Text>
        </View>
      </LinearGradient>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  gradient: { flex: 1, paddingHorizontal: SIZES.screenPadding, justifyContent: 'space-between', paddingVertical: 48 },
  header: { alignItems: 'center', marginTop: 20 },
  logo: { fontSize: 64 },
  logoText: { fontSize: 48, fontWeight: '900', color: COLORS.secondary, letterSpacing: 8, marginTop: -8 },
  tagline: { fontSize: 16, color: COLORS.accent, marginTop: 8, fontWeight: '500' },
  features: { marginVertical: 32 },
  featureRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 20 },
  featureIcon: { fontSize: 24, marginRight: 16 },
  featureText: { fontSize: 15, color: '#cccccc', flex: 1 },
  actions: { gap: 12 },
  primaryButton: {
    backgroundColor: COLORS.accent,
    borderRadius: SIZES.radiusLg,
    paddingVertical: 16,
    alignItems: 'center',
  },
  primaryButtonText: { color: '#fff', fontSize: 17, fontWeight: '700' },
  secondaryButton: {
    borderWidth: 1,
    borderColor: '#444',
    borderRadius: SIZES.radiusLg,
    paddingVertical: 16,
    alignItems: 'center',
  },
  secondaryButtonText: { color: '#ccc', fontSize: 15, fontWeight: '500' },
  legal: { alignItems: 'center' },
  legalText: { color: '#666', fontSize: 12, textAlign: 'center' },
  legalLink: { color: COLORS.accent, fontWeight: '600' },
});
