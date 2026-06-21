import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, SafeAreaView } from 'react-native';
import { COLORS } from '../../constants/colors';
import { SIZES } from '../../constants/theme';

export default function PrivacyScreen({ navigation }) {
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.back}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Privacy Policy</Text>
        <Text style={styles.updated}>Last updated: June 2025</Text>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {[
          { title: 'Information We Collect', body: 'We collect information you provide directly: name, email, password, profile details (Instagram handle, follower count, niche), and company information for brands. We also collect usage data, device information, and payment information processed through Stripe.' },
          { title: 'How We Use Your Information', body: 'We use your information to create and manage your account, facilitate matches between creators and brands, process payments and subscriptions, send notifications about deals and matches, improve our platform, and comply with legal obligations.' },
          { title: 'Information Sharing', body: 'Your profile information (name, niche, follower count, Instagram handle) is visible to other users to facilitate matches. We share payment information with Stripe to process subscriptions. We do not sell your personal data to advertisers or third parties.' },
          { title: 'Firebase & Messaging', body: 'Real-time messaging is powered by Firebase. Messages are stored in Firebase\'s infrastructure. We recommend not sharing sensitive personal information through the chat feature.' },
          { title: 'Data Retention', body: 'We retain your account data while your account is active. After account deletion, we retain certain data for up to 90 days for fraud prevention and legal compliance. Financial transaction records are retained for 7 years as required by law.' },
          { title: 'Your Rights', body: 'You have the right to access, correct, or delete your personal data. You can update your profile at any time. To delete your account and data, contact support@spark.com. We will process deletion requests within 30 days.' },
          { title: 'Security', body: 'We use industry-standard security measures including encrypted connections (HTTPS), hashed passwords, and JWT authentication. However, no system is 100% secure, and we encourage strong passwords and protecting your login credentials.' },
          { title: 'Cookies & Analytics', body: 'Our mobile app does not use browser cookies. We may collect analytics data about app usage to improve features. This data is aggregated and anonymized.' },
          { title: 'Children\'s Privacy', body: 'Spark is not intended for users under 18. We do not knowingly collect information from minors. If we discover a user is under 18, we will delete their account.' },
          { title: 'Contact Us', body: 'For privacy-related questions or to exercise your data rights, contact us at privacy@spark.com.' },
        ].map((section, i) => (
          <View key={i} style={styles.section}>
            <Text style={styles.sectionTitle}>{section.title}</Text>
            <Text style={styles.sectionBody}>{section.body}</Text>
          </View>
        ))}
        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: { padding: SIZES.screenPadding, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  back: { color: COLORS.accent, fontSize: 16, fontWeight: '500', marginBottom: 16 },
  title: { fontSize: 26, fontWeight: '700', color: COLORS.primary, marginBottom: 4 },
  updated: { fontSize: 13, color: '#888' },
  content: { flex: 1, padding: SIZES.screenPadding },
  section: { marginBottom: 24 },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: COLORS.primary, marginBottom: 8 },
  sectionBody: { fontSize: 14, color: '#555', lineHeight: 22 },
});
