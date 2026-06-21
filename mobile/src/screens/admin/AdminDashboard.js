import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, SafeAreaView, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { adminAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { COLORS } from '../../constants/colors';
import { SIZES, SHADOWS } from '../../constants/theme';

export default function AdminDashboard({ navigation }) {
  const { logout } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminAPI.getStats().then(setStats).catch(console.error).finally(() => setLoading(false));
  }, []);

  if (loading) return <SafeAreaView style={styles.container}><ActivityIndicator size="large" color={COLORS.accent} style={{ flex: 1 }} /></SafeAreaView>;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Admin Dashboard</Text>
        <TouchableOpacity onPress={logout}>
          <Text style={styles.logout}>Logout</Text>
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.statsGrid}>
          {[
            { label: 'Total Users', value: stats?.totalUsers || 0, icon: '👥', color: '#2196F3' },
            { label: 'Creators', value: stats?.activeCreators || 0, icon: '🎨', color: '#9C27B0' },
            { label: 'Brands', value: stats?.activeBrands || 0, icon: '🏢', color: '#FF6B00' },
            { label: 'Total Deals', value: stats?.totalDeals || 0, icon: '🤝', color: '#4CAF50' },
            { label: 'Completed', value: stats?.completedDeals || 0, icon: '✅', color: '#00C851' },
            { label: 'Open Disputes', value: stats?.openDisputes || 0, icon: '⚖️', color: stats?.openDisputes > 0 ? '#FF4444' : '#888' },
          ].map((s, i) => (
            <View key={i} style={[styles.statCard, { borderLeftColor: s.color }]}>
              <Text style={styles.statIcon}>{s.icon}</Text>
              <Text style={[styles.statValue, { color: s.color }]}>{s.value.toLocaleString()}</Text>
              <Text style={styles.statLabel}>{s.label}</Text>
            </View>
          ))}
        </View>

        <View style={styles.revenueCard}>
          <Text style={styles.revenueLabel}>Total Deal Volume</Text>
          <Text style={styles.revenueValue}>${(stats?.totalRevenue || 0).toLocaleString()}</Text>
        </View>

        <View style={styles.quickActions}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          {[
            { icon: '⚖️', label: 'Review Disputes', badge: stats?.openDisputes, onPress: () => navigation.navigate('Disputes') },
            { icon: '👥', label: 'Manage Users', onPress: () => navigation.navigate('Users') },
            { icon: '🤝', label: 'All Deals', onPress: () => navigation.navigate('Deals') },
          ].map((action, i) => (
            <TouchableOpacity key={i} style={styles.actionRow} onPress={action.onPress}>
              <Text style={styles.actionIcon}>{action.icon}</Text>
              <Text style={styles.actionLabel}>{action.label}</Text>
              {action.badge > 0 && (
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>{action.badge}</Text>
                </View>
              )}
              <Text style={styles.actionArrow}>→</Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: SIZES.screenPadding },
  title: { fontSize: 26, fontWeight: '700', color: COLORS.primary },
  logout: { color: '#FF4444', fontSize: 15, fontWeight: '600' },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: SIZES.screenPadding, gap: 12, marginBottom: 20 },
  statCard: { width: '47%', backgroundColor: COLORS.surface, borderRadius: SIZES.radiusMd, padding: 14, borderLeftWidth: 4, ...SHADOWS.sm },
  statIcon: { fontSize: 22, marginBottom: 6 },
  statValue: { fontSize: 26, fontWeight: '700', marginBottom: 2 },
  statLabel: { fontSize: 12, color: '#888' },
  revenueCard: { marginHorizontal: SIZES.screenPadding, backgroundColor: COLORS.primary, borderRadius: SIZES.radiusLg, padding: 24, alignItems: 'center', marginBottom: 28 },
  revenueLabel: { color: '#888', fontSize: 14, marginBottom: 6 },
  revenueValue: { color: '#fff', fontSize: 36, fontWeight: '900' },
  quickActions: { paddingHorizontal: SIZES.screenPadding },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: COLORS.primary, marginBottom: 16 },
  actionRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.surface, borderRadius: SIZES.radiusMd, padding: 16, marginBottom: 10, gap: 14, ...SHADOWS.sm },
  actionIcon: { fontSize: 24 },
  actionLabel: { flex: 1, fontSize: 16, fontWeight: '600', color: COLORS.primary },
  badge: { backgroundColor: '#FF4444', borderRadius: SIZES.radiusFull, width: 24, height: 24, alignItems: 'center', justifyContent: 'center' },
  badgeText: { color: '#fff', fontSize: 12, fontWeight: '700' },
  actionArrow: { color: COLORS.accent, fontSize: 20, fontWeight: '700' },
});
