import React from 'react';
import { View, Text, StyleSheet, SafeAreaView, ScrollView, TouchableOpacity, Linking, Alert } from 'react-native';
import { useAuth } from '../../context/AuthContext';
import { COLORS } from '../../constants/colors';
import { SIZES } from '../../constants/theme';

export default function BrandProfile() {
  const { user, logout } = useAuth();
  const bp = user?.brandProfile;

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
          <Text style={styles.title}>Brand Profile</Text>
          <TouchableOpacity onPress={handleLogout}>
            <Text style={styles.logout}>Sign Out</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.profileCard}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{bp?.companyName?.[0] || '?'}</Text>
          </View>
          <Text style={styles.companyName}>{bp?.companyName}</Text>
          <Text style={styles.industry}>{bp?.industry}</Text>
          {bp?.website && (
            <TouchableOpacity onPress={() => Linking.openURL(bp.website)}>
              <Text style={styles.website}>🌐 {bp.website}</Text>
            </TouchableOpacity>
          )}
          {user?.rating > 0 && (
            <Text style={styles.rating}>⭐ {user.rating.toFixed(1)} ({user.ratingCount} reviews)</Text>
          )}
        </View>

        {bp?.description && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>About</Text>
            <Text style={styles.description}>{bp.description}</Text>
          </View>
        )}

        {bp?.targetNiches?.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Target Niches</Text>
            <View style={styles.chips}>
              {bp.targetNiches.map(n => (
                <View key={n} style={styles.chip}>
                  <Text style={styles.chipText}>{n}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Account</Text>
          <View style={styles.accountInfo}>
            <Text style={styles.accountLabel}>Plan</Text>
            <Text style={styles.accountValue}>Free (Brands don't pay)</Text>
          </View>
          <View style={styles.accountInfo}>
            <Text style={styles.accountLabel}>Email</Text>
            <Text style={styles.accountValue}>{user?.email}</Text>
          </View>
        </View>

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
  profileCard: { alignItems: 'center', paddingHorizontal: SIZES.screenPadding, paddingVertical: 28 },
  avatar: { width: 88, height: 88, borderRadius: 44, backgroundColor: COLORS.accent, alignItems: 'center', justifyContent: 'center', marginBottom: 14 },
  avatarText: { color: '#fff', fontSize: 30, fontWeight: '700' },
  companyName: { fontSize: 24, fontWeight: '700', color: COLORS.primary, marginBottom: 4 },
  industry: { fontSize: 15, color: '#888', marginBottom: 10 },
  website: { color: COLORS.accent, fontSize: 14, fontWeight: '500', marginBottom: 8 },
  rating: { fontSize: 14, color: '#888' },
  section: { paddingHorizontal: SIZES.screenPadding, marginBottom: 20 },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: COLORS.primary, marginBottom: 10 },
  description: { fontSize: 15, color: '#555', lineHeight: 22 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { backgroundColor: COLORS.surface, borderRadius: SIZES.radiusFull, paddingHorizontal: 14, paddingVertical: 6, borderWidth: 1, borderColor: COLORS.border },
  chipText: { fontSize: 13, color: COLORS.primary, fontWeight: '500', textTransform: 'capitalize' },
  accountInfo: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  accountLabel: { fontSize: 14, color: '#888' },
  accountValue: { fontSize: 14, color: COLORS.primary, fontWeight: '500' },
  editButton: { margin: SIZES.screenPadding, backgroundColor: COLORS.surface, borderRadius: SIZES.radiusLg, paddingVertical: 16, alignItems: 'center', borderWidth: 1.5, borderColor: COLORS.border, marginBottom: 40 },
  editButtonText: { fontSize: 16, fontWeight: '700', color: COLORS.primary },
});
