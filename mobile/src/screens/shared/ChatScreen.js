import React, { useState, useEffect, useRef } from 'react';
import {
  View, Text, StyleSheet, SafeAreaView, FlatList,
  TextInput, TouchableOpacity, KeyboardAvoidingView, Platform, ActivityIndicator,
} from 'react-native';
import { useAuth } from '../../context/AuthContext';
import { sendMessage, subscribeToMessages, subscribeToTyping, updateTypingStatus } from '../../services/firebaseService';
import { messagesAPI } from '../../services/api';
import { COLORS } from '../../constants/colors';
import { SIZES } from '../../constants/theme';

export default function ChatScreen({ route, navigation }) {
  const { roomId, partnerName, partnerId } = route.params;
  const { user } = useAuth();
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(true);
  const [partnerTyping, setPartnerTyping] = useState(false);
  const [authorized, setAuthorized] = useState(false);
  const flatListRef = useRef(null);
  const typingTimer = useRef(null);

  useEffect(() => {
    authorizeAndListen();
    return () => cleanup();
  }, [roomId]);

  const authorizeAndListen = async () => {
    try {
      await messagesAPI.authorizeRoom(roomId);
      setAuthorized(true);

      const unsubMessages = subscribeToMessages(roomId, (msgs) => {
        setMessages(msgs.sort((a, b) => (a.timestamp || 0) - (b.timestamp || 0)));
        setLoading(false);
      });

      const unsubTyping = subscribeToTyping(roomId, user._id, setPartnerTyping);

      return () => { unsubMessages(); unsubTyping(); };
    } catch {
      setLoading(false);
      navigation.goBack();
    }
  };

  const cleanup = () => {
    if (typingTimer.current) clearTimeout(typingTimer.current);
    updateTypingStatus(roomId, user._id, false);
  };

  const handleSend = async () => {
    if (!text.trim()) return;
    const msg = text.trim();
    setText('');
    try {
      await sendMessage(roomId, user._id, msg);
      await messagesAPI.markRoomRead(roomId);
    } catch (err) {
      console.error('Send error:', err);
    }
  };

  const handleTyping = (value) => {
    setText(value);
    updateTypingStatus(roomId, user._id, true);
    if (typingTimer.current) clearTimeout(typingTimer.current);
    typingTimer.current = setTimeout(() => updateTypingStatus(roomId, user._id, false), 2000);
  };

  const renderMessage = ({ item, index }) => {
    const isMe = item.senderId === user._id;
    const time = item.timestamp ? new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '';

    return (
      <View style={[styles.messageRow, isMe && styles.messageRowMe]}>
        {!isMe && (
          <View style={styles.avatarSmall}>
            <Text style={styles.avatarSmallText}>{partnerName?.[0] || '?'}</Text>
          </View>
        )}
        <View style={[styles.bubble, isMe ? styles.bubbleMe : styles.bubbleThem]}>
          <Text style={[styles.bubbleText, isMe && styles.bubbleTextMe]}>{item.text}</Text>
          <Text style={[styles.timeText, isMe && styles.timeTextMe]}>{time}</Text>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.back}>←</Text>
        </TouchableOpacity>
        <View style={styles.headerInfo}>
          <Text style={styles.headerName}>{partnerName}</Text>
          {partnerTyping && <Text style={styles.typingText}>typing...</Text>}
        </View>
      </View>

      {loading ? (
        <ActivityIndicator size="large" color={COLORS.accent} style={{ flex: 1 }} />
      ) : (
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={{ flex: 1 }}
          keyboardVerticalOffset={0}
        >
          <FlatList
            ref={flatListRef}
            data={messages}
            keyExtractor={item => item.id}
            renderItem={renderMessage}
            contentContainerStyle={styles.messageList}
            onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: true })}
            ListEmptyComponent={
              <View style={styles.emptyChat}>
                <Text style={styles.emptyChatIcon}>💬</Text>
                <Text style={styles.emptyChatText}>No messages yet</Text>
                <Text style={styles.emptyChatSubtext}>Say hello and start the conversation!</Text>
              </View>
            }
          />

          <View style={styles.inputBar}>
            <TextInput
              style={styles.input}
              value={text}
              onChangeText={handleTyping}
              placeholder="Type a message..."
              placeholderTextColor="#888"
              multiline
              maxLength={1000}
            />
            <TouchableOpacity
              style={[styles.sendButton, !text.trim() && styles.sendButtonDisabled]}
              onPress={handleSend}
              disabled={!text.trim()}
            >
              <Text style={styles.sendIcon}>→</Text>
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: { flexDirection: 'row', alignItems: 'center', padding: SIZES.screenPadding, borderBottomWidth: 1, borderBottomColor: COLORS.border, gap: 16 },
  back: { fontSize: 24, color: COLORS.primary, fontWeight: '600', width: 32 },
  headerInfo: { flex: 1 },
  headerName: { fontSize: 17, fontWeight: '700', color: COLORS.primary },
  typingText: { fontSize: 12, color: COLORS.accent, marginTop: 2 },
  messageList: { padding: SIZES.screenPadding, paddingBottom: 8 },
  messageRow: { flexDirection: 'row', marginBottom: 12, alignItems: 'flex-end' },
  messageRowMe: { justifyContent: 'flex-end' },
  avatarSmall: { width: 28, height: 28, borderRadius: 14, backgroundColor: COLORS.border, alignItems: 'center', justifyContent: 'center', marginRight: 8 },
  avatarSmallText: { fontSize: 11, fontWeight: '700', color: COLORS.primary },
  bubble: { maxWidth: '75%', borderRadius: 18, paddingHorizontal: 14, paddingVertical: 10 },
  bubbleMe: { backgroundColor: COLORS.primary, borderBottomRightRadius: 4 },
  bubbleThem: { backgroundColor: COLORS.surface, borderBottomLeftRadius: 4 },
  bubbleText: { fontSize: 15, color: COLORS.primary, lineHeight: 20 },
  bubbleTextMe: { color: '#fff' },
  timeText: { fontSize: 10, color: '#888', marginTop: 4, alignSelf: 'flex-end' },
  timeTextMe: { color: 'rgba(255,255,255,0.6)' },
  emptyChat: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingTop: 80 },
  emptyChatIcon: { fontSize: 48, marginBottom: 16 },
  emptyChatText: { fontSize: 18, fontWeight: '700', color: COLORS.primary, marginBottom: 8 },
  emptyChatSubtext: { fontSize: 14, color: '#888' },
  inputBar: { flexDirection: 'row', alignItems: 'flex-end', padding: 12, borderTopWidth: 1, borderTopColor: COLORS.border, gap: 10 },
  input: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderRadius: SIZES.radiusLg,
    paddingHorizontal: 16,
    paddingVertical: 10,
    fontSize: 15,
    color: COLORS.primary,
    maxHeight: 100,
  },
  sendButton: { width: 44, height: 44, borderRadius: 22, backgroundColor: COLORS.accent, alignItems: 'center', justifyContent: 'center' },
  sendButtonDisabled: { backgroundColor: COLORS.border },
  sendIcon: { color: '#fff', fontSize: 18, fontWeight: '700' },
});
