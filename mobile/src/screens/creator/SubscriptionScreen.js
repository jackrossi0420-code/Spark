import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, SafeAreaView, ScrollView,
  TouchableOpacity, ActivityIndicator, Alert,
} from 'react-native';
import { StripeProvider, useStripe } from '@stripe/stripe-react-native';
import { paymentsAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { COLORS } from '../../constants/colors';
import { SIZES, SHADOWS } from '../../constants/theme';

function SubscriptionContent({ navigation }) {
  const { user } = useAuth();
  const { createPaymentMethod } = useStripe();
  const [loading, setLoading] = useState(false);
  const [subStatus, setSubStatus] = useState(null);

  useEffect(() => {
    paymentsAPI.getSubscriptionStatus().then(setSubStatus).catch(console.error);
  }, []);

  const subscribe = async () => {
    setLoading(true);
    try {
      const { paymentMethod, error } = await createPaymentMethod({
        paymentMethodType: 'Card',
      });
      if (error) throw new Error(error.message);
      const res = await paymentsAPI.createSubscription(paymentMethod.id);
      Alert.alert('Success! 🎉', 'Welcome to Spark! Your subscription is now active.', [
        { text: 'Start Browsing', onPress: () => navigation.goBack() },
      ]);
    } catch (err) {
      Alert.alert('Subscription Failed', err.message);
    } finally {
      setLoading(false);
    }
  };

  const cancel = () => {
    Alert.alert('Cancel Subscription', 'Your access will continue until the end of the billing period.', [
      { text: 'Keep Subscription', style: 'cancel' },
      {
        text: 'Cancel', style: 'destructive', onPress: async () => {
          try {
            await paymentsAPI.cancelSubscription();
            Alert.alert('Cancelled', 'Your subscription has been cancelled.');
            setSubStatus(prev => ({ ...prev, cancelAtPeriodEnd: true }));
          } catch (err) {
            Alert.alert('Error', err.message);
          }
        },
      },
    ]);
  };

  const isActive = ['active', 'trialing'].includes(user?.subscriptionStatus);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.back}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Subscription</Text>
        <View style={{ width: 32 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.hero}>
          <Text style={styles.heroEmoji}>⚡</Text>
          <Text style={styles.heroTitle}>Spark Creator Plan</Text>
          <Text style={styles.heroSubtitle}>Unlock the full creator marketplace</Text>
        </View>

        <View style={styles.pricingCard}>
          <View style={styles.pricingBadge}>
            <Text style={styles.pricingBadgeText}>INTRO OFFER</Text>
          </View>
          <Text style={styles.price}>$1</Text>
          <Text style={styles.priceUnit}>/month for first 3 months</Text>
          <View style={styles.divider} />
          <Text style={styles.thenPrice}>Then $35/month</Text>
          <Text style={styles.cancelNote}>Cancel anytime • No commitment</Text>
        </View>

        <View style={styles.features}>
          <Text style={styles.featuresTitle}>Everything Included</Text>
          {[
            { icon: '🎯', text: 'AI-powered brand matching' },
            { icon: '🔍', text: 'Browse & search all brands' },
            { icon: '💬', text: 'Unlimited messaging' },
            { icon: '🤝', text: 'Unlimited deal requests' },
            { icon: '💰', text: 'Earnings dashboard & tracking' },
            { icon: '⭐', text: 'Reputation system access' },
            { icon: '⚡', text: 'Exclusive deal opportunities' },
            { icon: '🏆', text: 'Loyalty rewards program' },
          ].map((f, i) => (
            <View key={i} style={styles.feature}>
              <Text style={styles.featureIcon}>{f.icon}</Text>
              <Text style={styles.featureText}>{f.text}</Text>
              <Text style={styles.featureCheck}>✓</Text>
            </View>
          ))}
        </View>

        {isActive ? (
          <View style={styles.activeSection}>
            <View style={styles.activeCard}>
              <Text style={styles.activeIcon}>✅</Text>
              <View>
                <Text style={styles.activeTitle}>Subscription Active</Text>
                <Text style={styles.activeDetail}>
                  {user?.subscriptionPhase === 'intro' ? '$1/month • Intro period' : '$35/month • Standard'}
                </Text>
                {subStatus?.cancelAtPeriodEnd && (
                  <Text style={styles.cancellingText}>Cancels at period end</Text>
                )}
              </View>
            </View>
            {!subStatus?.cancelAtPeriodEnd && (
              <TouchableOpacity style={styles.cancelButton} onPress={cancel}>
                <Text style={styles.cancelButtonText}>Cancel Subscription</Text>
              </TouchableOpacity>
            )}
          </View>
        ) : (
          <TouchableOpacity
            style={[styles.subscribeButton, loading && { opacity: 0.6 }]}
            onPress={subscribe}
            disabled={loading}
          >
            {loading ? <ActivityIndicator color="#fff" /> : (
              <>
                <Text style={styles.subscribeButtonText}>Start for $1/month</Text>
                <Text style={styles.subscribeButtonSub}>First 3 months • Then $35/mo</Text>
              </>
            )}
          </TouchableOpacity>
        )}

        <View style={styles.securityNote}>
          <Text style={styles.securityIcon}>🔒</Text>
          <Text style={styles.securityText}>Payments secured by Stripe. We never store your card details.</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

export default function SubscriptionScreen(props) {
  return (
    <StripeProvider publishableKey={process.env.EXPO_PUBLIC_STRIPE_PUBLISHABLE_KEY}>
      <SubscriptionContent {...props} />
    </StripeProvider>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: SIZES.screenPadding, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  back: { fontSize: 24, color: COLORS.primary, fontWeight: '600', width: 32 },
  headerTitle: { fontSize: 17, fontWeight: '700', color: COLORS.primary },
  content: { padding: SIZES.screenPadding },
  hero: { alignItems: 'center', paddingVertical: 32 },
  heroEmoji: { fontSize: 56, marginBottom: 12 },
  heroTitle: { fontSize: 28, fontWeight: '900', color: COLORS.primary, letterSpacing: 1 },
  heroSubtitle: { fontSize: 15, color: '#666', marginTop: 8 },
  pricingCard: { backgroundColor: COLORS.primary, borderRadius: SIZES.radiusXl, padding: 28, alignItems: 'center', marginBottom: 32, ...SHADOWS.lg },
  pricingBadge: { backgroundColor: COLORS.accent, borderRadius: SIZES.radiusFull, paddingHorizontal: 14, paddingVertical: 4, marginBottom: 20 },
  pricingBadgeText: { color: '#fff', fontSize: 11, fontWeight: '800', letterSpacing: 1 },
  price: { color: '#fff', fontSize: 64, fontWeight: '900', lineHeight: 72 },
  priceUnit: { color: '#888', fontSize: 14, marginBottom: 16 },
  divider: { width: '60%', height: 1, backgroundColor: '#333', marginBottom: 16 },
  thenPrice: { color: COLORS.accent, fontSize: 18, fontWeight: '700', marginBottom: 4 },
  cancelNote: { color: '#666', fontSize: 13 },
  features: { marginBottom: 32 },
  featuresTitle: { fontSize: 18, fontWeight: '700', color: COLORS.primary, marginBottom: 16 },
  feature: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: COLORS.border, gap: 12 },
  featureIcon: { fontSize: 20, width: 32 },
  featureText: { flex: 1, fontSize: 15, color: '#333' },
  featureCheck: { color: COLORS.accent, fontSize: 16, fontWeight: '700' },
  activeSection: { marginBottom: 24 },
  activeCard: { flexDirection: 'row', backgroundColor: '#E8F5E9', borderRadius: SIZES.radiusMd, padding: 16, gap: 14, alignItems: 'center', marginBottom: 12 },
  activeIcon: { fontSize: 28 },
  activeTitle: { fontSize: 16, fontWeight: '700', color: '#2E7D32' },
  activeDetail: { fontSize: 13, color: '#388E3C', marginTop: 2 },
  cancellingText: { fontSize: 12, color: '#E53935', marginTop: 2 },
  cancelButton: { borderWidth: 1, borderColor: '#888', borderRadius: SIZES.radiusMd, paddingVertical: 12, alignItems: 'center' },
  cancelButtonText: { color: '#888', fontSize: 14, fontWeight: '600' },
  subscribeButton: { backgroundColor: COLORS.accent, borderRadius: SIZES.radiusLg, paddingVertical: 18, alignItems: 'center', marginBottom: 20 },
  subscribeButtonText: { color: '#fff', fontSize: 19, fontWeight: '800' },
  subscribeButtonSub: { color: 'rgba(255,255,255,0.8)', fontSize: 12, marginTop: 4 },
  securityNote: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingBottom: 32 },
  securityIcon: { fontSize: 20 },
  securityText: { flex: 1, fontSize: 12, color: '#888', lineHeight: 18 },
});
