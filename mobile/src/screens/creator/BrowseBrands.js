import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, SafeAreaView, FlatList,
  TouchableOpacity, TextInput, ActivityIndicator, Alert,
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { usersAPI, matchesAPI } from '../../services/api';
import { COLORS } from '../../constants/colors';
import { SIZES, SHADOWS } from '../../constants/theme';

const NICHES = ['all', 'fashion', 'beauty', 'fitness', 'food', 'travel', 'tech', 'gaming', 'lifestyle', 'parenting', 'finance', 'education', 'entertainment', 'sports', 'music'];

export default function BrowseBrands({ navigation }) {
  const [brands, setBrands] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedNiche, setSelectedNiche] = useState('all');
  const [requesting, setRequesting] = useState({});

  const load = async (reset = false) => {
    const currentPage = reset ? 1 : page;
    try {
      const params = { page: currentPage, limit: 20 };
      if (selectedNiche !== 'all') params.niche = selectedNiche;
      if (search) params.search = search;
      const res = await usersAPI.getBrands(params);
      if (reset) setBrands(res.brands || []);
      else setBrands(prev => [...prev, ...(res.brands || [])]);
      setHasMore(currentPage < (res.pages || 1));
      if (reset) setPage(2); else setPage(prev => prev + 1);
    } catch (err) {
      if (err.message?.includes('subscription')) {
        Alert.alert('Subscription Required', 'You need an active subscription to browse brands.', [
          { text: 'Subscribe', onPress: () => navigation.navigate('Subscription') },
          { text: 'Cancel', style: 'cancel' },
        ]);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { setLoading(true); load(true); }, [selectedNiche, search]);

  const sendRequest = async (brandId) => {
    setRequesting(prev => ({ ...prev, [brandId]: true }));
    try {
      await matchesAPI.sendRequest(brandId);
      Alert.alert('Request Sent!', 'Your connection request has been sent. The brand will review your profile.');
    } catch (err) {
      Alert.alert('Error', err.message);
    } finally {
      setRequesting(prev => ({ ...prev, [brandId]: false }));
    }
  };

  const renderBrand = ({ item }) => (
    <View style={styles.brandCard}>
      <View style={styles.brandHeader}>
        <View style={styles.brandAvatar}>
          <Text style={styles.brandAvatarText}>{item.brandProfile?.companyName?.[0] || '?'}</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.brandName}>{item.brandProfile?.companyName}</Text>
          <Text style={styles.brandIndustry}>{item.brandProfile?.industry || 'Brand'}</Text>
        </View>
        {item.rating > 0 && (
          <View style={styles.ratingBadge}>
            <Text style={styles.ratingText}>⭐ {item.rating.toFixed(1)}</Text>
          </View>
        )}
      </View>

      {item.brandProfile?.description && (
        <Text style={styles.brandDesc} numberOfLines={2}>{item.brandProfile.description}</Text>
      )}

      {item.brandProfile?.targetNiches?.length > 0 && (
        <View style={styles.niches}>
          {item.brandProfile.targetNiches.slice(0, 3).map(n => (
            <View key={n} style={styles.nicheTag}>
              <Text style={styles.nicheTagText}>{n}</Text>
            </View>
          ))}
          {item.brandProfile.targetNiches.length > 3 && (
            <Text style={styles.moreNiches}>+{item.brandProfile.targetNiches.length - 3}</Text>
          )}
        </View>
      )}

      <View style={styles.cardActions}>
        <TouchableOpacity
          style={styles.viewButton}
          onPress={() => navigation.navigate('DealDetail', { brandId: item._id, viewMode: true })}
        >
          <Text style={styles.viewButtonText}>View Profile</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.requestButton, requesting[item._id] && styles.requestButtonDisabled]}
          onPress={() => sendRequest(item._id)}
          disabled={requesting[item._id]}
        >
          {requesting[item._id]
            ? <ActivityIndicator size="small" color="#fff" />
            : <Text style={styles.requestButtonText}>Request Deal →</Text>
          }
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Browse Brands</Text>
        <Text style={styles.subtitle}>Find brands to partner with</Text>
      </View>

      <View style={styles.searchRow}>
        <TextInput
          style={styles.searchInput}
          value={search}
          onChangeText={setSearch}
          placeholder="Search brands..."
          placeholderTextColor="#888"
        />
      </View>

      <View style={styles.filterRow}>
        <Text style={styles.filterLabel}>Niche:</Text>
        <View style={styles.pickerWrap}>
          <Picker
            selectedValue={selectedNiche}
            onValueChange={setSelectedNiche}
            style={styles.picker}
          >
            {NICHES.map(n => (
              <Picker.Item key={n} label={n === 'all' ? 'All Niches' : n.charAt(0).toUpperCase() + n.slice(1)} value={n} />
            ))}
          </Picker>
        </View>
      </View>

      {loading ? (
        <ActivityIndicator size="large" color={COLORS.accent} style={{ flex: 1 }} />
      ) : (
        <FlatList
          data={brands}
          keyExtractor={item => item._id}
          renderItem={renderBrand}
          contentContainerStyle={styles.list}
          onEndReached={() => hasMore && load()}
          onEndReachedThreshold={0.3}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Text style={styles.emptyIcon}>🔍</Text>
              <Text style={styles.emptyText}>No brands found</Text>
              <Text style={styles.emptySubtext}>Try a different niche or search term</Text>
            </View>
          }
          ListFooterComponent={hasMore ? <ActivityIndicator color={COLORS.accent} style={{ padding: 20 }} /> : null}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: { paddingHorizontal: SIZES.screenPadding, paddingTop: SIZES.screenPadding, paddingBottom: 12 },
  title: { fontSize: 26, fontWeight: '700', color: COLORS.primary },
  subtitle: { fontSize: 14, color: '#888', marginTop: 4 },
  searchRow: { paddingHorizontal: SIZES.screenPadding, marginBottom: 12 },
  searchInput: {
    backgroundColor: COLORS.surface,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    borderRadius: SIZES.radiusMd,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    color: COLORS.primary,
  },
  filterRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: SIZES.screenPadding, marginBottom: 16 },
  filterLabel: { fontSize: 14, fontWeight: '600', color: COLORS.primary, marginRight: 12 },
  pickerWrap: { flex: 1, backgroundColor: COLORS.surface, borderRadius: SIZES.radiusMd, borderWidth: 1.5, borderColor: COLORS.border },
  picker: { color: COLORS.primary, height: 44 },
  list: { paddingHorizontal: SIZES.screenPadding, paddingBottom: 32 },
  brandCard: { backgroundColor: COLORS.background, borderRadius: SIZES.radiusLg, padding: 16, marginBottom: 16, borderWidth: 1, borderColor: COLORS.border, ...SHADOWS.sm },
  brandHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  brandAvatar: { width: 48, height: 48, borderRadius: 24, backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  brandAvatarText: { color: '#fff', fontSize: 20, fontWeight: '700' },
  brandName: { fontSize: 16, fontWeight: '700', color: COLORS.primary },
  brandIndustry: { fontSize: 13, color: '#888', marginTop: 2 },
  ratingBadge: { backgroundColor: COLORS.surface, borderRadius: SIZES.radiusFull, paddingHorizontal: 10, paddingVertical: 4 },
  ratingText: { fontSize: 13, fontWeight: '600' },
  brandDesc: { fontSize: 14, color: '#555', lineHeight: 20, marginBottom: 12 },
  niches: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 },
  nicheTag: { backgroundColor: COLORS.surface, borderRadius: SIZES.radiusFull, paddingHorizontal: 10, paddingVertical: 4, borderWidth: 1, borderColor: COLORS.border },
  nicheTagText: { fontSize: 12, color: COLORS.primary, fontWeight: '500' },
  moreNiches: { fontSize: 12, color: '#888', alignSelf: 'center' },
  cardActions: { flexDirection: 'row', gap: 10 },
  viewButton: { flex: 1, borderWidth: 1.5, borderColor: COLORS.primary, borderRadius: SIZES.radiusMd, paddingVertical: 10, alignItems: 'center' },
  viewButtonText: { fontSize: 14, fontWeight: '600', color: COLORS.primary },
  requestButton: { flex: 1, backgroundColor: COLORS.accent, borderRadius: SIZES.radiusMd, paddingVertical: 10, alignItems: 'center' },
  requestButtonDisabled: { opacity: 0.6 },
  requestButtonText: { fontSize: 14, fontWeight: '700', color: '#fff' },
  empty: { alignItems: 'center', paddingTop: 80 },
  emptyIcon: { fontSize: 48, marginBottom: 16 },
  emptyText: { fontSize: 18, fontWeight: '700', color: COLORS.primary, marginBottom: 8 },
  emptySubtext: { fontSize: 14, color: '#888' },
});
