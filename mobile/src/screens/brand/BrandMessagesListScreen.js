import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, SafeAreaView, FlatList, TouchableOpacity, ActivityIndicator } from 'react-native';
import { messagesAPI } from '../../services/api';
import { COLORS } from '../../constants/colors';
import { SIZES } from '../../constants/theme';

export default function BrandMessagesListScreen({ navigation }) {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    messagesAPI.getRooms().then(res => setRooms(res.rooms || [])).catch(console.error).finally(() => setLoading(false));
  }, []);

  const renderRoom = ({ item }) => {
    const creator = item.creator;
    const name = `${creator?.firstName || ''} ${creator?.lastName || ''}`.trim() || 'Creator';

    return (
      <TouchableOpacity
        style={styles.roomCard}
        onPress={() => navigation.navigate('Chat', { roomId: item.chatRoomId, partnerName: name, partnerId: creator?._id })}
      >
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{name?.[0] || '?'}</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.roomName}>{name}</Text>
          <Text style={styles.niche}>{creator?.creatorProfile?.niche || 'Creator'}</Text>
        </View>
        <Text style={styles.time}>{new Date(item.lastInteraction).toLocaleDateString()}</Text>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}><Text style={styles.title}>Messages</Text></View>
      {loading
        ? <ActivityIndicator size="large" color={COLORS.accent} style={{ flex: 1 }} />
        : <FlatList
            data={rooms}
            keyExtractor={item => item._id}
            renderItem={renderRoom}
            contentContainerStyle={styles.list}
            ListEmptyComponent={<View style={styles.empty}><Text style={styles.emptyIcon}>💬</Text><Text style={styles.emptyText}>No conversations yet</Text></View>}
          />
      }
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: { padding: SIZES.screenPadding },
  title: { fontSize: 26, fontWeight: '700', color: COLORS.primary },
  list: { paddingHorizontal: SIZES.screenPadding },
  roomCard: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  avatar: { width: 48, height: 48, borderRadius: 24, backgroundColor: COLORS.accent, alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: '#fff', fontSize: 18, fontWeight: '700' },
  roomName: { fontSize: 16, fontWeight: '600', color: COLORS.primary },
  niche: { fontSize: 13, color: '#888', textTransform: 'capitalize', marginTop: 2 },
  time: { fontSize: 12, color: '#888' },
  empty: { alignItems: 'center', paddingTop: 80 },
  emptyIcon: { fontSize: 48, marginBottom: 12 },
  emptyText: { fontSize: 16, color: '#888' },
});
