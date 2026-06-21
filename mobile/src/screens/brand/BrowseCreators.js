import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, SafeAreaView, FlatList,
  TouchableOpacity, TextInput, ActivityIndicator, Linking,
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { usersAPI, matchesAPI } from '../../services/api';
import { COLORS } from '../../constants/colors';
import { SIZES, SHADOWS } from '../../constants/theme';

const NICHES = ['all', 'fashion', 'beauty', 'fitness', 'food', 'travel', 'tech', 'gaming', 'lifestyle', 'parenting', 'finance', 'education', 'entertainment', 'sports', 'music'];

const formatFollowers = (count) => {
  if (count >= 1000000) return `${(count / 1000000).toFixed(1)}M`;
  if (count >= 1000) return `${(count / 1000).toFixed(0)}K`;
  return count?.toString() || '0';
};

export default function BrowseCreators({ navigation }) {
  const [creators, setCreators] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedNiche, setSelectedNiche] = useState('all');

  const load = async (reset = false) => {
    const currentPage = reset ? 1 : page;
    try {
      const params = { page: currentPage, limit: 20 };
      if (selectedNiche !== 'all') params.niche = selectedNiche;
      if (search) params.search = search;
      const res = await usersAPI.getCreators(params);
      if (reset) setCreators(res.creators || []);
      else setCreators(prev => [...prev, ...(res.creators || [])]);
      setHasMore(currentPage < (res.pages || 1));
      if (reset) setPage(2); else setPage(prev => prev + 1);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { setLoading(true); load(true); }, [selectedNiche, search]);

  const renderCreator = ({ item }) => (
    <View style={styles.creatorCard}>
      <View style={styles.cardHeader}>
        <View style={styles.avatarContainer}>
          {item.profileImage ? (
            <View style={styles.avatar} />
          ) : (
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{item.firstName?.[0]}{item.lastName?.[0]}</Text>
            </View>
          )}
          <View style={styles.nicheBadge}>
            <Text style={styles.nicheBadgeText}>{item.creatorProfile?.niche || '?'}</Text>
          </View>
        </View>

        <View style={styles.creatorInfo}>
          <Text style={styles.creatorName}>{item.firstName} {item.lastName}</Text>
          {item.creatorProfile?.instagramHandle && (
            <TouchableOpacity
              onPress={() => Linking.openURL(`https://instagram.com/${item.creatorProfile.instagramHandle}`)}
            >
              <Text style={styles.instagram}>@{item.creatorProfile.instagramHandle} 📱</Text>
            </TouchableOpacity>
          )}
          <View style={styles.statsRow}>
            <View style={styles.stat}>
              <Text style={styles.statValue}>{formatFollowers(item.creatorProfile?.followerCount)}</Text>
              <Text style={styles.statLabel}>followers</Text>
            </View>
            {item.rating > 0 && (
              <View style={styles.stat}>
                <Text style={styles.statValue}>⭐ {item.rating.toFixed(1)}</Text>
                <Text style={styles.statLabel}>rating</Text>
              </View>
            )}
          </View>
        </View>
      </View>

      {item.creatorProfile?.bio && (
        <Text style={styles.bio} numberOfLines={2}>{item.creatorProfile.bio}</Text>
      )}

      <TouchableOpacity
        style={styles.chatButton}
        onPress={() => navigation.navigate('Chat', {
          creatorId: item._id,
          creatorName: `${item.firstName} ${item.lastName}`,
          viewMode: true,
        })}
      >
        <Text style={styles.chatButtonText}>💬 View Full Profile & Chat</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Browse Creators</Text>
        <Text style={styles.subtitle}>Find the perfect creator for your brand</Text>
      </View>

      <View style={styles.searchRow}>
        <TextInput
          style={styles.searchInput}
          value={search}
          onChangeText={setSearch}
          placeholder="Search creators..."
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
          data={creators}
          keyExtractor={item => item._id}
          renderItem={renderCreator}
          contentContainerStyle={styles.list}
          onEndReached={() => hasMore && load()}
          onEndReachedThreshold={0.3}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Text style={styles.emptyIcon}>🔍</Text>
              <Text style={styles.emptyText}>No creators found</Text>
            </View>
          }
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
  searchInput: { backgroundColor: COLORS.surface, borderWidth: 1.5, borderColor: COLORS.border, borderRadius: SIZES.radiusMd, paddingHorizontal: 14, paddingVertical: 12, fontSize: 15, color: COLORS.primary },
  filterRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: SIZES.screenPadding, marginBottom: 16 },
  filterLabel: { fontSize: 14, fontWeight: '600', color: COLORS.primary, marginRight: 12 },
  pickerWrap: { flex: 1, backgroundColor: COLORS.surface, borderRadius: SIZES.radiusMd, borderWidth: 1.5, borderColor: COLORS.border },
  picker: { color: COLORS.primary, height: 44 },
  list: { paddingHorizontal: SIZES.screenPadding, paddingBottom: 32 },
  creatorCard: { backgroundColor: COLORS.background, borderRadius: SIZES.radiusLg, padding: 16, marginBottom: 16, borderWidth: 1, borderColor: COLORS.border, ...SHADOWS.sm },
  cardHeader: { flexDirection: 'row', marginBottom: 12 },
  avatarContainer: { position: 'relative', marginRight: 14 },
  avatar: { width: 64, height: 64, borderRadius: 32, backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: '#fff', fontSize: 22, fontWeight: '700' },
  nicheBadge: { position: 'absolute', bottom: -4, right: -4, backgroundColor: COLORS.accent, borderRadius: SIZES.radiusFull, paddingHorizontal: 6, paddingVertical: 2 },
  nicheBadgeText: { color: '#fff', fontSize: 9, fontWeight: '700', textTransform: 'uppercase' },
  creatorInfo: { flex: 1 },
  creatorName: { fontSize: 17, fontWeight: '700', color: COLORS.primary, marginBottom: 4 },
  instagram: { fontSize: 14, color: COLORS.accent, fontWeight: '500', marginBottom: 8 },
  statsRow: { flexDirection: 'row', gap: 20 },
  stat: { alignItems: 'flex-start' },
  statValue: { fontSize: 15, fontWeight: '700', color: COLORS.primary },
  statLabel: { fontSize: 11, color: '#888' },
  bio: { fontSize: 14, color: '#555', lineHeight: 20, marginBottom: 14 },
  chatButton: { backgroundColor: COLORS.primary, borderRadius: SIZES.radiusMd, paddingVertical: 12, alignItems: 'center' },
  chatButtonText: { color: '#fff', fontSize: 14, fontWeight: '600' },
  empty: { alignItems: 'center', paddingTop: 80 },
  emptyIcon: { fontSize: 48, marginBottom: 16 },
  emptyText: { fontSize: 18, fontWeight: '700', color: COLORS.primary },
});
