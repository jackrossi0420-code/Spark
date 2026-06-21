import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, SafeAreaView, ScrollView,
  TouchableOpacity, ActivityIndicator, RefreshControl,
} from 'react-native';
import { useAuth } from '../../context/AuthContext';
import { dealsAPI, matchesAPI } from '../../services/api';
import { COLORS } from '../../constants/colors';
import { SIZES, SHADOWS } from '../../constants/theme';

export default function CreatorDashboard({ navigation }) {
  const { user } = useAuth();
  const [deals, setDeals] = useState([]);
  const [pendingMatches, setPendingMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = async () => {
    try {
      const [dealsRes, matchesRes] = await Promise.all([
        dealsAPI.getDeals({ limit: 5 }),
        matchesAPI.getMatches({ status: 'pending', limit: 5 }),
      ]);
      setDeals(dealsRes.deals || []);
      setPendingMatches(matchesRes.matches || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => { load(); }, []);

  const activeDeals = deals.filter(d => ['approved', 'in_progress', 'submitted'].includes(d.status));
  const totalEarnings = deals.filter(d => d.status === 'completed').reduce((sum, d) => sum + d.amount, 0);

  const hasActiveSubscription = ['trialing', 'active'].includes(user?.subscriptionStatus);

  if (loading) return (
    <SafeAreaView style={styles.container}>
      <ActivityIndicator size="large" color={COLORS.accent} style={{ flex: 1 }} />
    </SafeAreaView>
  );

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} tintColor={COLORS.accent} />}
      >
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>Good morning,</Text>
            <Text style={styles.name}>{user?.firstName} ⚡</Text>
          </View>
          {!hasActiveSubscription && (
            <TouchableOpacity style={styles.subscribeChip} onPress={() => navigation.navigate('Subscription')}>
              <Text style={styles.subscribeChipText}>Subscribe $1/mo</Text>
            </TouchableOpacity>
          )}
        </View>

        {!hasActiveSubscription && (
          <TouchableOpacity style={styles.subscriptionBanner} onPress={() => navigation.navigate('Subscription')}>
            <Text style={styles.bannerIcon}>🔓</Text>
            <View style={{ flex: 1 }}>
              <Text style={styles.bannerTitle}>Unlock Full Access</Text>
              <Text style={styles.bannerSubtitle}>Start for just $1/month • Cancel anytime</Text>
            </View>
            <Text style={styles.bannerArrow}>→</Text>
          </TouchableOpacity>
        )}

        <View style={styles.statsGrid}>
          {[
            { label: 'Total Earned', value: `$${totalEarnings.toLocaleString()}`, icon: '💰', accent: true },
            { label: 'Active Deals', value: activeDeals.length, icon: '🤝', accent: false },
            { label: 'Followers', value: (user?.creatorProfile?.followerCount || 0).toLocaleString(), icon: '👥', accent: false },
            { label: 'Rating', value: user?.rating ? `${user.rating}★` : 'N/A', icon: '⭐', accent: false },
          ].map((stat, i) => (
            <View key={i} style={[styles.statCard, stat.accent && styles.statCardAccent]}>
              <Text style={styles.statIcon}>{stat.icon}</Text>
              <Text style={[styles.statValue, stat.accent && styles.statValueAccent]}>{stat.value}</Text>
              <Text style={[styles.statLabel, stat.accent && styles.statLabelAccent]}>{stat.label}</Text>
            </View>
          ))}
        </View>

        {pendingMatches.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>New Matches 🎯</Text>
              <TouchableOpacity onPress={() => navigation.navigate('Browse')}>
                <Text style={styles.seeAll}>See all →</Text>
              </TouchableOpacity>
            </View>
            {pendingMatches.slice(0, 3).map(match => (
              <TouchableOpacity key={match._id} style={styles.matchCard}>
                <View style={styles.matchAvatar}>
                  <Text style={styles.matchAvatarText}>
                    {match.brand?.brandProfile?.companyName?.[0] || '?'}
                  </Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.matchName}>{match.brand?.brandProfile?.companyName || 'Unknown Brand'}</Text>
                  <Text style={styles.matchDetail}>{match.brand?.brandProfile?.industry || 'Brand'}</Text>
                </View>
                <View style={styles.matchScore}>
                  <Text style={styles.matchScoreText}>{match.score}%</Text>
                  <Text style={styles.matchLabel}>match</Text>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        )}

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Your Deals</Text>
            <TouchableOpacity>
              <Text style={styles.seeAll}>See all →</Text>
            </TouchableOpacity>
          </View>
          {deals.length === 0 ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyIcon}>🤝</Text>
              <Text style={styles.emptyTitle}>No deals yet</Text>
              <Text style={styles.emptySubtitle}>Browse brands and send a connection request to get started</Text>
              <TouchableOpacity style={styles.emptyButton} onPress={() => navigation.navigate('Browse')}>
                <Text style={styles.emptyButtonText}>Browse Brands</Text>
              </TouchableOpacity>
            </View>
          ) : (
            deals.slice(0, 4).map(deal => (
              <TouchableOpacity
                key={deal._id}
                style={styles.dealCard}
                onPress={() => navigation.navigate('DealDetail', { dealId: deal._id })}
              >
                <View style={styles.dealInfo}>
                  <Text style={styles.dealTitle} numberOfLines={1}>{deal.title}</Text>
                  <Text style={styles.dealBrand}>{deal.brand?.brandProfile?.companyName}</Text>
                </View>
                <View style={styles.dealRight}>
                  <Text style={styles.dealAmount}>${deal.amount}</Text>
                  <View style={[styles.dealStatus, { backgroundColor: COLORS.deal[deal.status] + '20' }]}>
                    <Text style={[styles.dealStatusText, { color: COLORS.deal[deal.status] }]}>{deal.status.replace('_', ' ')}</Text>
                  </View>
                </View>
              </TouchableOpacity>
            ))
          )}
        </View>

        {user?.subscriptionStatus === 'active' && user?.creatorProfile?.loyaltyPoints >= 100 && (
          <View style={styles.rewardBanner}>
            <Text style={styles.rewardIcon}>🏆</Text>
            <View style={{ flex: 1 }}>
              <Text style={styles.rewardTitle}>Loyalty Reward Available!</Text>
              <Text style={styles.rewardSubtitle}>{user.creatorProfile.loyaltyPoints} points • Redeem for exclusive perks</Text>
            </View>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', padding: SIZES.screenPadding, paddingBottom: 8 },
  greeting: { fontSize: 14, color: '#888' },
  name: { fontSize: 26, fontWeight: '700', color: COLORS.primary },
  subscribeChip: { backgroundColor: COLORS.accent, borderRadius: SIZES.radiusFull, paddingHorizontal: 14, paddingVertical: 8 },
  subscribeChipText: { color: '#fff', fontSize: 13, fontWeight: '600' },
  subscriptionBanner: { marginHorizontal: SIZES.screenPadding, backgroundColor: '#000', borderRadius: SIZES.radiusLg, padding: 16, flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 20 },
  bannerIcon: { fontSize: 28 },
  bannerTitle: { color: '#fff', fontSize: 16, fontWeight: '700' },
  bannerSubtitle: { color: '#aaa', fontSize: 13 },
  bannerArrow: { color: COLORS.accent, fontSize: 20, fontWeight: '700' },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: SIZES.screenPadding, gap: 12, marginBottom: 24 },
  statCard: { width: '47%', backgroundColor: COLORS.surface, borderRadius: SIZES.radiusLg, padding: 16, ...SHADOWS.sm },
  statCardAccent: { backgroundColor: COLORS.accent },
  statIcon: { fontSize: 22, marginBottom: 8 },
  statValue: { fontSize: 22, fontWeight: '700', color: COLORS.primary },
  statValueAccent: { color: '#fff' },
  statLabel: { fontSize: 12, color: '#888', marginTop: 2 },
  statLabelAccent: { color: 'rgba(255,255,255,0.8)' },
  section: { paddingHorizontal: SIZES.screenPadding, marginBottom: 24 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: COLORS.primary },
  seeAll: { color: COLORS.accent, fontSize: 14, fontWeight: '600' },
  matchCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.surface, borderRadius: SIZES.radiusMd, padding: 14, marginBottom: 10, ...SHADOWS.sm },
  matchAvatar: { width: 44, height: 44, borderRadius: 22, backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  matchAvatarText: { color: '#fff', fontSize: 18, fontWeight: '700' },
  matchName: { fontSize: 15, fontWeight: '600', color: COLORS.primary },
  matchDetail: { fontSize: 13, color: '#888', marginTop: 2 },
  matchScore: { alignItems: 'center' },
  matchScoreText: { fontSize: 18, fontWeight: '700', color: COLORS.accent },
  matchLabel: { fontSize: 11, color: '#888' },
  dealCard: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: COLORS.surface, borderRadius: SIZES.radiusMd, padding: 14, marginBottom: 10, ...SHADOWS.sm },
  dealInfo: { flex: 1, marginRight: 12 },
  dealTitle: { fontSize: 15, fontWeight: '600', color: COLORS.primary },
  dealBrand: { fontSize: 13, color: '#888', marginTop: 2 },
  dealRight: { alignItems: 'flex-end', gap: 6 },
  dealAmount: { fontSize: 16, fontWeight: '700', color: COLORS.primary },
  dealStatus: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: SIZES.radiusFull },
  dealStatusText: { fontSize: 11, fontWeight: '600' },
  emptyState: { alignItems: 'center', padding: 40 },
  emptyIcon: { fontSize: 48, marginBottom: 12 },
  emptyTitle: { fontSize: 18, fontWeight: '700', color: COLORS.primary, marginBottom: 8 },
  emptySubtitle: { fontSize: 14, color: '#888', textAlign: 'center', lineHeight: 20 },
  emptyButton: { marginTop: 20, backgroundColor: COLORS.accent, borderRadius: SIZES.radiusLg, paddingHorizontal: 24, paddingVertical: 12 },
  emptyButtonText: { color: '#fff', fontSize: 15, fontWeight: '600' },
  rewardBanner: { marginHorizontal: SIZES.screenPadding, backgroundColor: '#FFF3E0', borderRadius: SIZES.radiusLg, padding: 16, flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 32, borderWidth: 1, borderColor: '#FFE0B2' },
  rewardIcon: { fontSize: 28 },
  rewardTitle: { fontSize: 15, fontWeight: '700', color: '#E65100' },
  rewardSubtitle: { fontSize: 13, color: '#BF360C', marginTop: 2 },
});
