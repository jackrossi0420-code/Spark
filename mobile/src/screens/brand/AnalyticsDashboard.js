import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, SafeAreaView, ScrollView, ActivityIndicator } from 'react-native';
import { dealsAPI } from '../../services/api';
import { COLORS } from '../../constants/colors';
import { SIZES, SHADOWS } from '../../constants/theme';

const formatNumber = (n) => {
  if (n >= 1000000) return `${(n / 1000000).toFixed(1)}M`;
  if (n >= 1000) return `${(n / 1000).toFixed(0)}K`;
  return n?.toLocaleString() || '0';
};

export default function AnalyticsDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    dealsAPI.getAnalytics().then(setData).catch(console.error).finally(() => setLoading(false));
  }, []);

  if (loading) return <SafeAreaView style={styles.container}><ActivityIndicator size="large" color={COLORS.accent} style={{ flex: 1 }} /></SafeAreaView>;

  const statusCounts = (data?.deals || []).reduce((acc, d) => {
    acc[d.status] = (acc[d.status] || 0) + 1;
    return acc;
  }, {});

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.title}>Campaign Analytics</Text>
          <Text style={styles.subtitle}>Track your brand partnerships</Text>
        </View>

        <View style={styles.metricsGrid}>
          {[
            { label: 'Total Reach', value: formatNumber(data?.totalReach || 0), icon: '👥', desc: 'combined followers' },
            { label: 'Campaigns', value: data?.completedCampaigns || 0, icon: '✅', desc: 'completed' },
            { label: 'Total Spent', value: `$${(data?.totalSpent || 0).toLocaleString()}`, icon: '💰', desc: 'on creators' },
            { label: 'Avg Engagement', value: `${(data?.avgEngagement || 0).toFixed(1)}%`, icon: '📊', desc: 'rate' },
          ].map((m, i) => (
            <View key={i} style={styles.metricCard}>
              <Text style={styles.metricIcon}>{m.icon}</Text>
              <Text style={styles.metricValue}>{m.value}</Text>
              <Text style={styles.metricLabel}>{m.label}</Text>
              <Text style={styles.metricDesc}>{m.desc}</Text>
            </View>
          ))}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Deal Status Overview</Text>
          <View style={styles.statusGrid}>
            {Object.entries(statusCounts).map(([status, count]) => (
              <View key={status} style={styles.statusItem}>
                <View style={[styles.statusDot, { backgroundColor: COLORS.deal[status] || '#888' }]} />
                <Text style={styles.statusLabel}>{status.replace('_', ' ')}</Text>
                <Text style={styles.statusCount}>{count}</Text>
              </View>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Recent Deals</Text>
          {(data?.deals || []).slice(0, 6).map(deal => (
            <View key={deal._id} style={styles.dealRow}>
              <View style={styles.creatorAvatar}>
                <Text style={styles.creatorAvatarText}>{deal.creator?.firstName?.[0] || '?'}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.dealCreator}>{deal.creator?.firstName} {deal.creator?.lastName}</Text>
                <Text style={styles.dealTitle} numberOfLines={1}>{deal.title}</Text>
              </View>
              <View style={styles.dealRight}>
                <Text style={styles.dealAmount}>${deal.amount}</Text>
                <View style={[styles.statusBadge, { backgroundColor: (COLORS.deal[deal.status] || '#888') + '20' }]}>
                  <Text style={[styles.statusBadgeText, { color: COLORS.deal[deal.status] || '#888' }]}>{deal.status.replace('_', ' ')}</Text>
                </View>
              </View>
            </View>
          ))}
          {(!data?.deals || data.deals.length === 0) && (
            <Text style={styles.noData}>No deals yet. Creators will reach out to you once they find your brand.</Text>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: { padding: SIZES.screenPadding, paddingBottom: 16 },
  title: { fontSize: 26, fontWeight: '700', color: COLORS.primary },
  subtitle: { fontSize: 14, color: '#888', marginTop: 4 },
  metricsGrid: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: SIZES.screenPadding, gap: 12, marginBottom: 24 },
  metricCard: { width: '47%', backgroundColor: COLORS.surface, borderRadius: SIZES.radiusLg, padding: 16, ...SHADOWS.sm },
  metricIcon: { fontSize: 24, marginBottom: 8 },
  metricValue: { fontSize: 22, fontWeight: '700', color: COLORS.primary, marginBottom: 2 },
  metricLabel: { fontSize: 12, fontWeight: '600', color: COLORS.primary },
  metricDesc: { fontSize: 11, color: '#888' },
  section: { paddingHorizontal: SIZES.screenPadding, marginBottom: 28 },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: COLORS.primary, marginBottom: 16 },
  statusGrid: { gap: 10 },
  statusItem: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  statusDot: { width: 10, height: 10, borderRadius: 5 },
  statusLabel: { flex: 1, fontSize: 14, color: '#555', textTransform: 'capitalize' },
  statusCount: { fontSize: 15, fontWeight: '700', color: COLORS.primary },
  dealRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: COLORS.border, gap: 12 },
  creatorAvatar: { width: 40, height: 40, borderRadius: 20, backgroundColor: COLORS.border, alignItems: 'center', justifyContent: 'center' },
  creatorAvatarText: { fontSize: 15, fontWeight: '700', color: COLORS.primary },
  dealCreator: { fontSize: 14, fontWeight: '600', color: COLORS.primary },
  dealTitle: { fontSize: 12, color: '#888', marginTop: 2 },
  dealRight: { alignItems: 'flex-end', gap: 4 },
  dealAmount: { fontSize: 15, fontWeight: '700', color: COLORS.primary },
  statusBadge: { borderRadius: SIZES.radiusFull, paddingHorizontal: 8, paddingVertical: 3 },
  statusBadgeText: { fontSize: 10, fontWeight: '600', textTransform: 'capitalize' },
  noData: { fontSize: 14, color: '#888', textAlign: 'center', paddingVertical: 20, lineHeight: 22 },
});
