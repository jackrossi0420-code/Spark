import React from 'react';
import { View, Text, StyleSheet, SafeAreaView, ScrollView, TouchableOpacity, Linking, Alert } from 'react-native';
import { useAuth } from '../../context/AuthContext';
import { COLORS } from '../../constants/colors';
import { SIZES, SHADOWS } from '../../constants/theme';

const formatFollowers = (count) => {
  if (count >= 1000000) return `${(count / 1000000).toFixed(1)}M`;
  if (count >= 1000) return `${(count / 1000).toFixed(0)}K`;
  return count?.toString() || '0';
};

export default function CreatorProfile({ navigation }) {
  const { user, logout } = useAuth();
  const cp = user?.creatorProfile;

  const handleLogout = () => {
    Alert.alert('Sign Out', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Sign Out', style: 'destructive', onPress: logout },
    ]);
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.title}>My Profile</Text>
          <TouchableOpacity onPress={handleLogout}>
            <Text style={styles.logout}>Sign Out</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.profileCard}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{user?.firstName?.[0]}{user?.lastName?.[0]}</Text>
          </View>
          <Text style={styles.name}>{user?.firstName} {user?.lastName}</Text>
          {cp?.instagramHandle && (
            <TouchableOpacity onPress={() => Linking.openURL(cp.instagramUrl || `https://instagram.com/${cp.instagramHandle}`)}>
              <Text style={styles.instagram}>@{cp.instagramHandle} 📱</Text>
            </TouchableOpacity>
          )}
          {cp?.niche && (
            <View style={styles.nicheBadge}>
              <Text style={styles.nicheText}>{cp.niche}</Text>
            </View>
          )}
          {user?.rating > 0 && (
            <Text style={styles.rating}>⭐ {user.rating.toFixed(1)} ({user.ratingCount} reviews)</Text>
          )}
        </View>

        <View style={styles.statsRow}>
          {[
            { label: 'Followers', value: formatFollowers(cp?.followerCount) },
            { label: 'Engagement', value: `${cp?.engagementRate || 0}%` },
            { label: 'Deals Done', value: cp?.completedDeals || 0 },
          ].map((s, i) => (
            <View key={i} style={styles.statItem}>
              <Text style={styles.statValue}>{s.value}</Text>
              <Text style={styles.statLabel}>{s.label}</Text>
            </View>
          ))}
        </View>

        {cp?.bio && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Bio</Text>
            <Text style={styles.bio}>{cp.bio}</Text>
          </View>
        )}

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Subscription</Text>
          <View style={styles.subCard}>
            <View style={{ flex: 1 }}>
              <Text style={styles.subStatus}>
                {user?.subscriptionStatus === 'active' ? '✅ Active' :
                 user?.subscriptionStatus === 'trialing' ? '🆓 Trial' : '❌ Inactive'}
              </Text>
              <Text style={styles.subDetail}>
                {user?.subscriptionPhase === 'intro' ? '$1/month • Intro' : '$35/month • Standard'}
              </Text>
            </View>
            <TouchableOpacity style={styles.manageBtn} onPress={() => navigation.navigate('Subscription')}>
              <Text style={styles.manageBtnText}>Manage</Text>
            </TouchableOpacity>
          </View>
        </View>

        {(cp?.loyaltyPoints || 0) > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Loyalty Points</Text>
            <View style={styles.loyaltyCard}>
              <Text style={styles.loyaltyIcon}>🏆</Text>
              <Text style={styles.loyaltyPoints}>{cp.loyaltyPoints} points</Text>
              <Text style={styles.loyaltyDesc}>Earn points by completing deals and leaving reviews</Text>
            </View>
          </View>
        )}

        <TouchableOpacity style={styles.editButton}>
          <Text style={styles.editButtonText}>Edit Profile</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: SIZES.screenPadding },
  title: { fontSize: 22, fontWeight: '700', color: COLORS.primary },
  logout: { color: '#FF4444', fontSize: 15, fontWeight: '600' },
  profileCard: { alignItems: 'center', paddingHorizontal: SIZES.screenPadding, paddingVertical: 24 },
  avatar: { width: 88, height: 88, borderRadius: 44, backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center', marginBottom: 14 },
  avatarText: { color: '#fff', fontSize: 30, fontWeight: '700' },
  name: { fontSize: 22, fontWeight: '700', color: COLORS.primary, marginBottom: 6 },
  instagram: { color: COLORS.accent, fontSize: 15, fontWeight: '500', marginBottom: 10 },
  nicheBadge: { backgroundColor: COLORS.accent + '20', borderRadius: SIZES.radiusFull, paddingHorizontal: 14, paddingVertical: 6, marginBottom: 10 },
  nicheText: { color: COLORS.accent, fontSize: 13, fontWeight: '700', textTransform: 'capitalize' },
  rating: { fontSize: 14, color: '#888', fontWeight: '500' },
  statsRow: { flexDirection: 'row', borderTopWidth: 1, borderBottomWidth: 1, borderColor: COLORS.border, marginHorizontal: SIZES.screenPadding, marginBottom: 24 },
  statItem: { flex: 1, alignItems: 'center', paddingVertical: 16 },
  statValue: { fontSize: 20, fontWeight: '700', color: COLORS.primary },
  statLabel: { fontSize: 12, color: '#888', marginTop: 4 },
  section: { paddingHorizontal: SIZES.screenPadding, marginBottom: 20 },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: COLORS.primary, marginBottom: 10 },
  bio: { fontSize: 15, color: '#555', lineHeight: 22 },
  subCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.surface, borderRadius: SIZES.radiusMd, padding: 16 },
  subStatus: { fontSize: 16, fontWeight: '700', color: COLORS.primary, marginBottom: 4 },
  subDetail: { fontSize: 13, color: '#888' },
  manageBtn: { backgroundColor: COLORS.primary, borderRadius: SIZES.radiusMd, paddingHorizontal: 16, paddingVertical: 8 },
  manageBtnText: { color: '#fff', fontSize: 13, fontWeight: '600' },
  loyaltyCard: { backgroundColor: '#FFF3E0', borderRadius: SIZES.radiusMd, padding: 16, alignItems: 'center', gap: 8 },
  loyaltyIcon: { fontSize: 32 },
  loyaltyPoints: { fontSize: 22, fontWeight: '700', color: '#E65100' },
  loyaltyDesc: { fontSize: 13, color: '#BF360C', textAlign: 'center' },
  editButton: { margin: SIZES.screenPadding, backgroundColor: COLORS.surface, borderRadius: SIZES.radiusLg, paddingVertical: 16, alignItems: 'center', borderWidth: 1.5, borderColor: COLORS.border, marginBottom: 40 },
  editButtonText: { fontSize: 16, fontWeight: '700', color: COLORS.primary },
});
