import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, SafeAreaView, FlatList, TouchableOpacity, ActivityIndicator } from 'react-native';
import { messagesAPI } from '../../services/api';
import { COLORS } from '../../constants/colors';
import { SIZES, SHADOWS } from '../../constants/theme';

export default function MessagesListScreen({ navigation }) {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    messagesAPI.getRooms().then(res => setRooms(res.rooms || [])).catch(console.error).finally(() => setLoading(false));
  }, []);

  const renderRoom = ({ item }) => {
    const partner = item.brand || item.creator;
    const name = partner?.brandProfile?.companyName || `${partner?.firstName} ${partner?.lastName}`;

    return (
      <TouchableOpacity
        style={styles.roomCard}
        onPress={() => navigation.navigate('Chat', { roomId: item.chatRoomId, partnerName: name, partnerId: partner?._id })}
      >
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{name?.[0] || '?'}</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.roomName}>{name}</Text>
          <Text style={styles.roomTime}>{new Date(item.lastInteraction).toLocaleDateString()}</Text>
        </View>
        <Text style={styles.arrow}>→</Text>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Messages</Text>
      </View>
      {loading
        ? <ActivityIndicator size="large" color={COLORS.accent} style={{ flex: 1 }} />
        : <FlatList
            data={rooms}
            keyExtractor={item => item._id}
            renderItem={renderRoom}
            contentContainerStyle={styles.list}
            ListEmptyComponent={
              <View style={styles.empty}>
                <Text style={styles.emptyIcon}>💬</Text>
                <Text style={styles.emptyTitle}>No messages yet</Text>
                <Text style={styles.emptySubtitle}>Connect with brands to start chatting</Text>
              </View>
            }
          />
      }
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: { padding: SIZES.screenPadding },
  title: { fontSize: 26, fontWeight: '700', color: COLORS.primary },
  list: { paddingHorizontal: SIZES.screenPadding, paddingBottom: 32 },
  roomCard: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  avatar: { width: 48, height: 48, borderRadius: 24, backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: '#fff', fontSize: 18, fontWeight: '700' },
  roomName: { fontSize: 16, fontWeight: '600', color: COLORS.primary },
  roomTime: { fontSize: 13, color: '#888', marginTop: 2 },
  arrow: { color: '#ccc', fontSize: 18 },
  empty: { alignItems: 'center', paddingTop: 80 },
  emptyIcon: { fontSize: 48, marginBottom: 16 },
  emptyTitle: { fontSize: 18, fontWeight: '700', color: COLORS.primary, marginBottom: 8 },
  emptySubtitle: { fontSize: 14, color: '#888' },
});
