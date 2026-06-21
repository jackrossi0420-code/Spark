import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, SafeAreaView, ScrollView, ActivityIndicator } from 'react-native';
import { dealsAPI } from '../../services/api';
import { COLORS } from '../../constants/colors';
import { SIZES, SHADOWS } from '../../constants/theme';

export default function EarningsDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    dealsAPI.getEarnings().then(setData).catch(console.error).finally(() => setLoading(false));
  }, []);

  if (loading) return <SafeAreaView style={styles.container}><ActivityIndicator size="large" color={COLORS.accent} style={{ flex: 1 }} /></SafeAreaView>;

  const months = data?.monthlyEarnings ? Object.entries(data.monthlyEarnings).sort().slice(-6) : [];
  const maxEarning = Math.max(...months.map(([, v]) => v), 1);

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.title}>Earnings</Text>
          <Text style={styles.subtitle}>Track your creator revenue</Text>
        </View>

        <View style={styles.totalCard}>
          <Text style={styles.totalLabel}>Total Lifetime Earnings</Text>
          <Text style={styles.totalAmount}>${(data?.totalEarnings || 0).toLocaleString()}</Text>
          <Text style={styles.totalDeals}>{data?.completedDeals || 0} completed deals</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Last 6 Months</Text>
          <View style={styles.chart}>
            {months.length === 0 ? (
              <Text style={styles.noData}>No earnings data yet</Text>
            ) : months.map(([month, amount]) => (
              <View key={month} style={styles.bar}>
                <Text style={styles.barAmount}>${amount >= 1000 ? `${(amount / 1000).toFixed(1)}k` : amount}</Text>
                <View style={styles.barTrack}>
                  <View style={[styles.barFill, { height: `${(amount / maxEarning) * 100}%` }]} />
                </View>
                <Text style={styles.barMonth}>{month.slice(5)}</Text>
              </View>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Recent Completed Deals</Text>
          {(data?.deals || []).slice(0, 5).map(deal => (
            <View key={deal._id} style={styles.dealRow}>
              <View style={styles.dealDot} />
              <View style={{ flex: 1 }}>
                <Text style={styles.dealTitle} numberOfLines={1}>{deal.title}</Text>
                <Text style={styles.dealBrand}>{deal.brand?.brandProfile?.companyName}</Text>
              </View>
              <Text style={styles.dealAmount}>${deal.amount}</Text>
            </View>
          ))}
          {(!data?.deals || data.deals.length === 0) && (
            <Text style={styles.noData}>No completed deals yet. Complete your first deal to start earning!</Text>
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
  totalCard: { marginHorizontal: SIZES.screenPadding, backgroundColor: COLORS.primary, borderRadius: SIZES.radiusXl, padding: 28, marginBottom: 24, alignItems: 'center' },
  totalLabel: { color: '#888', fontSize: 14, marginBottom: 8 },
  totalAmount: { color: '#fff', fontSize: 44, fontWeight: '900', marginBottom: 4 },
  totalDeals: { color: COLORS.accent, fontSize: 14, fontWeight: '600' },
  section: { paddingHorizontal: SIZES.screenPadding, marginBottom: 28 },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: COLORS.primary, marginBottom: 16 },
  chart: { flexDirection: 'row', alignItems: 'flex-end', height: 160, gap: 8 },
  bar: { flex: 1, alignItems: 'center', height: '100%', justifyContent: 'flex-end' },
  barAmount: { fontSize: 10, color: '#888', marginBottom: 4 },
  barTrack: { width: '60%', height: 100, backgroundColor: COLORS.surface, borderRadius: 4, justifyContent: 'flex-end', overflow: 'hidden' },
  barFill: { backgroundColor: COLORS.accent, borderRadius: 4, minHeight: 4 },
  barMonth: { fontSize: 11, color: '#888', marginTop: 4, fontWeight: '600' },
  dealRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: COLORS.border, gap: 12 },
  dealDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: COLORS.accent },
  dealTitle: { fontSize: 14, fontWeight: '600', color: COLORS.primary },
  dealBrand: { fontSize: 13, color: '#888', marginTop: 2 },
  dealAmount: { fontSize: 16, fontWeight: '700', color: COLORS.accent },
  noData: { fontSize: 14, color: '#888', textAlign: 'center', paddingVertical: 20, lineHeight: 22 },
});
