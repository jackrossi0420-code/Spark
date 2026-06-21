import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, SafeAreaView, ScrollView, TouchableOpacity, ActivityIndicator, RefreshControl } from 'react-native';
import { useAuth } from '../../context/AuthContext';
import { dealsAPI, matchesAPI } from '../../services/api';
import { COLORS } from '../../constants/colors';
import { SIZES, SHADOWS } from '../../constants/theme';

export default function BrandDashboard({ navigation }) {
  const { user } = useAuth();
  const [analytics, setAnalytics] = useState(null);
  const [pendingRequests, setPendingRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = async () => {
    try {
      const [analyticsRes, matchesRes] = await Promise.all([
        dealsAPI.getAnalytics(),
        matchesAPI.getMatches({ status: 'pending', limit: 5 }),
      ]);
      setAnalytics(analyticsRes);
      setPendingRequests(matchesRes.matches?.filter(m => m.creatorStatus === 'accepted' && m.brandStatus === 'pending') || []);
    } catch (err) { console.error(err); }
    finally { setLoading(false); setRefreshing(false); }
  };

  useEffect(() => { load(); }, []);

  if (loading) return <SafeAreaView style={styles.container}><ActivityIndicator size="large" color={COLORS.accent} style={{ flex: 1 }} /></SafeAreaView>;

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} tintColor={COLORS.accent} />}
      >
        <View style={styles.header}>
          <Text style={styles.greeting}>Brand Dashboard</Text>
          <Text style={styles.brandName}>{user?.brandProfile?.companyName} 🏢</Text>
        </View>

        <View style={styles.statsGrid}>
          {[
            { label: 'Total Reach', value: `${((analytics?.totalReach || 0) / 1000).toFixed(0)}K`, icon: '👥', accent: true },
            { label: 'Campaigns', value: analytics?.completedCampaigns || 0, icon: '✅' },
            { label: 'Active Deals', value: (analytics?.deals || []).filter(d => ['in_progress', 'approved'].includes(d.status)).length, icon: '🤝' },
            { label: 'Total Spent', value: `$${(analytics?.totalSpent || 0).toLocaleString()}`, icon: '💰' },
          ].map((s, i) => (
            <View key={i} style={[styles.statCard, s.accent && styles.statCardAccent]}>
              <Text style={styles.statIcon}>{s.icon}</Text>
              <Text style={[styles.statValue, s.accent && styles.statValueAccent]}>{s.value}</Text>
              <Text style={[styles.statLabel, s.accent && styles.statLabelAccent]}>{s.label}</Text>
            </View>
          ))}
        </View>

        {pendingRequests.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Creator Requests 📩</Text>
            <Text style={styles.sectionSubtitle}>{pendingRequests.length} creator{pendingRequests.length > 1 ? 's' : ''} want to work with you</Text>
            {pendingRequests.slice(0, 3).map(match => (
              <View key={match._id} style={styles.requestCard}>
                <View style={styles.creatorAvatar}>
                  <Text style={styles.creatorAvatarText}>{match.creator?.firstName?.[0] || '?'}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.creatorName}>{match.creator?.firstName} {match.creator?.lastName}</Text>
                  <Text style={styles.creatorNiche}>{match.creator?.creatorProfile?.niche} • {(match.creator?.creatorProfile?.followerCount || 0).toLocaleString()} followers</Text>
                </View>
                <Text style={[styles.matchScore, { color: COLORS.accent }]}>{match.score}%</Text>
              </View>
            ))}
          </View>
        )}

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Recent Campaigns</Text>
          {(analytics?.deals || []).slice(0, 4).map(deal => (
            <TouchableOpacity
              key={deal._id}
              style={styles.dealCard}
              onPress={() => navigation.navigate('DealDetail', { dealId: deal._id })}
            >
              <View style={{ flex: 1 }}>
                <Text style={styles.dealTitle} numberOfLines={1}>{deal.title}</Text>
                <Text style={styles.dealCreator}>{deal.creator?.firstName} {deal.creator?.lastName}</Text>
              </View>
              <View style={styles.dealRight}>
                <Text style={styles.dealAmount}>${deal.amount}</Text>
                <View style={[styles.dealStatus, { backgroundColor: (COLORS.deal[deal.status] || '#888') + '20' }]}>
                  <Text style={[styles.dealStatusText, { color: COLORS.deal[deal.status] || '#888' }]}>{deal.status.replace('_', ' ')}</Text>
                </View>
              </View>
            </TouchableOpacity>
          ))}
          {(!analytics?.deals || analytics.deals.length === 0) && (
            <View style={styles.emptyState}>
              <Text style={styles.emptyIcon}>📢</Text>
              <Text style={styles.emptyTitle}>No campaigns yet</Text>
              <Text style={styles.emptySubtitle}>Creators will reach out to you once they find your brand profile</Text>
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: { padding: SIZES.screenPadding, paddingBottom: 8 },
  greeting: { fontSize: 14, color: '#888' },
  brandName: { fontSize: 26, fontWeight: '700', color: COLORS.primary },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: SIZES.screenPadding, gap: 12, marginBottom: 24 },
  statCard: { width: '47%', backgroundColor: COLORS.surface, borderRadius: SIZES.radiusLg, padding: 16, ...SHADOWS.sm },
  statCardAccent: { backgroundColor: COLORS.accent },
  statIcon: { fontSize: 22, marginBottom: 8 },
  statValue: { fontSize: 22, fontWeight: '700', color: COLORS.primary },
  statValueAccent: { color: '#fff' },
  statLabel: { fontSize: 12, color: '#888', marginTop: 2 },
  statLabelAccent: { color: 'rgba(255,255,255,0.8)' },
  section: { paddingHorizontal: SIZES.screenPadding, marginBottom: 24 },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: COLORS.primary, marginBottom: 4 },
  sectionSubtitle: { fontSize: 13, color: COLORS.accent, marginBottom: 14, fontWeight: '500' },
  requestCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.surface, borderRadius: SIZES.radiusMd, padding: 14, marginBottom: 10, ...SHADOWS.sm, gap: 12 },
  creatorAvatar: { width: 44, height: 44, borderRadius: 22, backgroundColor: COLORS.border, alignItems: 'center', justifyContent: 'center' },
  creatorAvatarText: { fontSize: 16, fontWeight: '700', color: COLORS.primary },
  creatorName: { fontSize: 15, fontWeight: '600', color: COLORS.primary },
  creatorNiche: { fontSize: 13, color: '#888', marginTop: 2, textTransform: 'capitalize' },
  matchScore: { fontSize: 18, fontWeight: '700' },
  dealCard: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: COLORS.surface, borderRadius: SIZES.radiusMd, padding: 14, marginBottom: 10, ...SHADOWS.sm },
  dealTitle: { fontSize: 15, fontWeight: '600', color: COLORS.primary },
  dealCreator: { fontSize: 13, color: '#888', marginTop: 2 },
  dealRight: { alignItems: 'flex-end', gap: 6 },
  dealAmount: { fontSize: 16, fontWeight: '700', color: COLORS.primary },
  dealStatus: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: SIZES.radiusFull },
  dealStatusText: { fontSize: 11, fontWeight: '600', textTransform: 'capitalize' },
  emptyState: { alignItems: 'center', padding: 32 },
  emptyIcon: { fontSize: 40, marginBottom: 12 },
  emptyTitle: { fontSize: 17, fontWeight: '700', color: COLORS.primary, marginBottom: 8 },
  emptySubtitle: { fontSize: 14, color: '#888', textAlign: 'center', lineHeight: 20 },
});
