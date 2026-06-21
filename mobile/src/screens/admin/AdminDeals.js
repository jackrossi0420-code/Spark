import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, SafeAreaView, FlatList, TouchableOpacity, ActivityIndicator } from 'react-native';
import { adminAPI } from '../../services/api';
import { COLORS } from '../../constants/colors';
import { SIZES, SHADOWS } from '../../constants/theme';

export default function AdminDeals() {
  const [deals, setDeals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');

  const load = async () => {
    try {
      const params = {};
      if (statusFilter) params.status = statusFilter;
      const res = await adminAPI.getDeals(params);
      setDeals(res.deals || []);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [statusFilter]);

  const STATUSES = ['', 'request_sent', 'pending', 'approved', 'in_progress', 'disputed', 'completed'];

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>All Deals</Text>
        <Text style={styles.count}>{deals.length} deals</Text>
      </View>
      <View style={styles.filterRow}>
        {STATUSES.slice(0, 4).map(s => (
          <TouchableOpacity key={s} style={[styles.filterChip, statusFilter === s && styles.filterChipActive]} onPress={() => setStatusFilter(s)}>
            <Text style={[styles.filterText, statusFilter === s && styles.filterTextActive]}>{s || 'All'}</Text>
          </TouchableOpacity>
        ))}
      </View>
      {loading
        ? <ActivityIndicator size="large" color={COLORS.accent} style={{ flex: 1 }} />
        : <FlatList
            data={deals}
            keyExtractor={item => item._id}
            renderItem={({ item }) => (
              <View style={styles.dealCard}>
                <Text style={styles.dealTitle} numberOfLines={1}>{item.title}</Text>
                <Text style={styles.dealParties}>{item.creator?.firstName} {item.creator?.lastName} → {item.brand?.brandProfile?.companyName}</Text>
                <View style={styles.dealMeta}>
                  <Text style={styles.dealAmount}>${item.amount}</Text>
                  <View style={[styles.statusBadge, { backgroundColor: (COLORS.deal[item.status] || '#888') + '20' }]}>
                    <Text style={[styles.statusText, { color: COLORS.deal[item.status] || '#888' }]}>{item.status.replace(/_/g, ' ')}</Text>
                  </View>
                </View>
              </View>
            )}
            contentContainerStyle={styles.list}
            ListEmptyComponent={<Text style={styles.empty}>No deals found</Text>}
          />
      }
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: SIZES.screenPadding },
  title: { fontSize: 22, fontWeight: '700', color: COLORS.primary },
  count: { color: '#888', fontSize: 14 },
  filterRow: { flexDirection: 'row', paddingHorizontal: SIZES.screenPadding, gap: 8, marginBottom: 16, flexWrap: 'wrap' },
  filterChip: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: SIZES.radiusFull, borderWidth: 1.5, borderColor: COLORS.border },
  filterChipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  filterText: { fontSize: 12, color: '#888', fontWeight: '600' },
  filterTextActive: { color: '#fff' },
  list: { paddingHorizontal: SIZES.screenPadding, paddingBottom: 32 },
  dealCard: { backgroundColor: COLORS.surface, borderRadius: SIZES.radiusMd, padding: 14, marginBottom: 10, ...SHADOWS.sm },
  dealTitle: { fontSize: 15, fontWeight: '700', color: COLORS.primary, marginBottom: 4 },
  dealParties: { fontSize: 13, color: '#555', marginBottom: 8 },
  dealMeta: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  dealAmount: { fontSize: 16, fontWeight: '700', color: COLORS.primary },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: SIZES.radiusFull },
  statusText: { fontSize: 11, fontWeight: '600', textTransform: 'capitalize' },
  empty: { textAlign: 'center', color: '#888', padding: 40 },
});
