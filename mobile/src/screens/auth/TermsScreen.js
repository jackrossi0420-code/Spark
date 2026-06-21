import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, SafeAreaView } from 'react-native';
import { COLORS } from '../../constants/colors';
import { SIZES } from '../../constants/theme';

export default function TermsScreen({ navigation }) {
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.back}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Terms of Service</Text>
        <Text style={styles.updated}>Last updated: June 2025</Text>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {[
          { title: '1. Acceptance of Terms', body: 'By accessing or using Spark, you agree to be bound by these Terms of Service. If you do not agree to these terms, you may not use our platform. These terms apply to all users including content creators and brands.' },
          { title: '2. User Accounts', body: 'You must provide accurate information when creating your account. You are responsible for maintaining the confidentiality of your credentials. Brands are required to have a valid website to register. We reserve the right to suspend accounts that violate our policies.' },
          { title: '3. Creator Subscriptions', body: 'Content creators pay $1/month for the first three months (introductory pricing), then $35/month thereafter. Subscriptions auto-renew unless cancelled. You may cancel at any time, and access continues until the end of the billing period. Brands use Spark free of charge.' },
          { title: '4. Deal Terms', body: 'Deals between creators and brands are agreements between those parties. Spark facilitates connections but is not a party to individual brand deals. All deal terms, payment amounts, and deliverables must be agreed upon through our platform.' },
          { title: '5. Content Standards', body: 'Users may not promote illegal products, adult content, hate speech, or prohibited categories as defined by our category filters. Brands are responsible for ensuring their products comply with applicable laws. Creators must disclose sponsored content per FTC guidelines.' },
          { title: '6. Payments & Refunds', body: 'Subscription fees are non-refundable except as required by law. Deal payments between creators and brands are subject to our escrow process. Disputes regarding deal payments may be submitted through our dispute resolution system.' },
          { title: '7. Dispute Resolution', body: 'Spark provides a dispute resolution mechanism for deal-related issues. Users must submit evidence to support their claims. Our admin team reviews disputes and makes final determinations. Refunds may be issued at our discretion based on dispute findings.' },
          { title: '8. Intellectual Property', body: 'Content created by creators for brands remains subject to the terms agreed in individual deals. Spark does not claim ownership of user content. By posting on our platform, you grant us a license to display your profile information to facilitate matches.' },
          { title: '9. Privacy', body: 'Your use of Spark is also governed by our Privacy Policy. We collect information necessary to operate the platform, facilitate matches, and process payments. We do not sell your personal information to third parties.' },
          { title: '10. Termination', body: 'We may terminate or suspend your account for violations of these terms. You may terminate your account at any time. Upon termination, your profile will be removed from the platform, but we may retain certain data as required by law.' },
          { title: '11. Limitation of Liability', body: 'Spark is not liable for the actions of users on our platform, the quality of content created, or the success of brand campaigns. Our liability is limited to the subscription fees paid in the three months preceding any claim.' },
          { title: '12. Changes to Terms', body: 'We may update these terms from time to time. We will notify you of significant changes via email or in-app notification. Continued use of Spark after changes constitutes acceptance of the updated terms.' },
          { title: '13. Contact Us', body: 'For questions about these terms, contact us at legal@spark.com or through the app\'s support center.' },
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
