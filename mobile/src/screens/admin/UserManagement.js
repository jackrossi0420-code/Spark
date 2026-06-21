import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, SafeAreaView, FlatList,
  TouchableOpacity, TextInput, ActivityIndicator, Alert,
} from 'react-native';
import { adminAPI } from '../../services/api';
import { COLORS } from '../../constants/colors';
import { SIZES, SHADOWS } from '../../constants/theme';

export default function UserManagement() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [userType, setUserType] = useState('');
  const [acting, setActing] = useState({});

  const load = async () => {
    try {
      const params = {};
      if (search) params.search = search;
      if (userType) params.userType = userType;
      const res = await adminAPI.getUsers(params);
      setUsers(res.users || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [search, userType]);

  const toggleSuspend = async (user) => {
    const isSuspended = user.isSuspended;
    Alert.alert(
      isSuspended ? 'Unsuspend User' : 'Suspend User',
      `Are you sure you want to ${isSuspended ? 'unsuspend' : 'suspend'} ${user.firstName} ${user.lastName}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: isSuspended ? 'Unsuspend' : 'Suspend',
          style: isSuspended ? 'default' : 'destructive',
          onPress: async () => {
            setActing(prev => ({ ...prev, [user._id]: true }));
            try {
              if (isSuspended) await adminAPI.unsuspendUser(user._id);
              else await adminAPI.suspendUser(user._id);
              setUsers(prev => prev.map(u => u._id === user._id ? { ...u, isSuspended: !isSuspended } : u));
            } catch (err) {
              Alert.alert('Error', err.message);
            } finally {
              setActing(prev => ({ ...prev, [user._id]: false }));
            }
          },
        },
      ]
    );
  };

  const renderUser = ({ item }) => (
    <View style={styles.userCard}>
      <View style={styles.userInfo}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{item.firstName?.[0]}{item.lastName?.[0]}</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.userName}>{item.firstName} {item.lastName}</Text>
          <Text style={styles.userEmail}>{item.email}</Text>
          <View style={styles.tags}>
            <View style={[styles.tag, item.userType === 'creator' ? styles.tagCreator : styles.tagBrand]}>
              <Text style={styles.tagText}>{item.userType}</Text>
            </View>
            {item.isSuspended && <View style={styles.tagSuspended}><Text style={styles.tagText}>suspended</Text></View>}
            {item.subscriptionStatus === 'active' && <View style={styles.tagActive}><Text style={styles.tagText}>subscribed</Text></View>}
          </View>
        </View>
      </View>
      <TouchableOpacity
        style={[styles.actionBtn, item.isSuspended ? styles.unsuspendBtn : styles.suspendBtn]}
        onPress={() => toggleSuspend(item)}
        disabled={acting[item._id]}
      >
        {acting[item._id]
          ? <ActivityIndicator size="small" color="#fff" />
          : <Text style={styles.actionBtnText}>{item.isSuspended ? 'Unsuspend' : 'Suspend'}</Text>
        }
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>User Management</Text>
      </View>

      <View style={styles.filters}>
        <TextInput
          style={styles.searchInput}
          value={search}
          onChangeText={setSearch}
          placeholder="Search users..."
          placeholderTextColor="#888"
        />
        <View style={styles.typeFilters}>
          {['', 'creator', 'brand'].map(type => (
            <TouchableOpacity
              key={type}
              style={[styles.typeBtn, userType === type && styles.typeBtnActive]}
              onPress={() => setUserType(type)}
            >
              <Text style={[styles.typeBtnText, userType === type && styles.typeBtnTextActive]}>
                {type === '' ? 'All' : type.charAt(0).toUpperCase() + type.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {loading ? (
        <ActivityIndicator size="large" color={COLORS.accent} style={{ flex: 1 }} />
      ) : (
        <FlatList
          data={users}
          keyExtractor={item => item._id}
          renderItem={renderUser}
          contentContainerStyle={styles.list}
          ListEmptyComponent={<Text style={styles.empty}>No users found</Text>}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: { padding: SIZES.screenPadding },
  title: { fontSize: 22, fontWeight: '700', color: COLORS.primary },
  filters: { paddingHorizontal: SIZES.screenPadding, gap: 10, marginBottom: 16 },
  searchInput: { backgroundColor: COLORS.surface, borderWidth: 1.5, borderColor: COLORS.border, borderRadius: SIZES.radiusMd, paddingHorizontal: 14, paddingVertical: 11, fontSize: 15, color: COLORS.primary },
  typeFilters: { flexDirection: 'row', gap: 8 },
  typeBtn: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: SIZES.radiusFull, borderWidth: 1.5, borderColor: COLORS.border },
  typeBtnActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  typeBtnText: { fontSize: 13, color: '#888', fontWeight: '600' },
  typeBtnTextActive: { color: '#fff' },
  list: { paddingHorizontal: SIZES.screenPadding, paddingBottom: 32 },
  userCard: { backgroundColor: COLORS.surface, borderRadius: SIZES.radiusMd, padding: 14, marginBottom: 10, ...SHADOWS.sm },
  userInfo: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, marginBottom: 12 },
  avatar: { width: 40, height: 40, borderRadius: 20, backgroundColor: COLORS.border, alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontSize: 15, fontWeight: '700', color: COLORS.primary },
  userName: { fontSize: 15, fontWeight: '700', color: COLORS.primary },
  userEmail: { fontSize: 13, color: '#888', marginTop: 2 },
  tags: { flexDirection: 'row', gap: 6, marginTop: 6 },
  tag: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: SIZES.radiusFull },
  tagCreator: { backgroundColor: '#E3F2FD' },
  tagBrand: { backgroundColor: '#FFF3E0' },
  tagSuspended: { backgroundColor: '#FFEBEE', paddingHorizontal: 8, paddingVertical: 3, borderRadius: SIZES.radiusFull },
  tagActive: { backgroundColor: '#E8F5E9', paddingHorizontal: 8, paddingVertical: 3, borderRadius: SIZES.radiusFull },
  tagText: { fontSize: 11, fontWeight: '600', color: COLORS.primary },
  actionBtn: { borderRadius: SIZES.radiusMd, paddingVertical: 10, alignItems: 'center' },
  suspendBtn: { backgroundColor: '#c62828' },
  unsuspendBtn: { backgroundColor: '#2E7D32' },
  actionBtnText: { color: '#fff', fontSize: 14, fontWeight: '600' },
  empty: { textAlign: 'center', color: '#888', padding: 40, fontSize: 15 },
});
