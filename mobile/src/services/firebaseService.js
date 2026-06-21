import { initializeApp } from 'firebase/app';
import { getDatabase, ref, push, onValue, off, query, orderByChild, limitToLast, serverTimestamp } from 'firebase/database';

const firebaseConfig = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN,
  databaseURL: process.env.EXPO_PUBLIC_FIREBASE_DATABASE_URL,
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID,
};

const app = initializeApp(firebaseConfig);
const db = getDatabase(app);

export const sendMessage = async (roomId, senderId, text) => {
  const roomRef = ref(db, `chats/${roomId}/messages`);
  await push(roomRef, {
    senderId,
    text,
    timestamp: serverTimestamp(),
    status: 'sent',
  });
};

export const subscribeToMessages = (roomId, callback, messageLimit = 50) => {
  const messagesRef = query(
    ref(db, `chats/${roomId}/messages`),
    orderByChild('timestamp'),
    limitToLast(messageLimit)
  );
  onValue(messagesRef, (snapshot) => {
    const data = snapshot.val();
    if (!data) { callback([]); return; }
    const messages = Object.entries(data).map(([id, msg]) => ({ id, ...msg }));
    callback(messages);
  });
  return () => off(messagesRef);
};

export const updateTypingStatus = async (roomId, userId, isTyping) => {
  const typingRef = ref(db, `chats/${roomId}/typing/${userId}`);
  const { set } = await import('firebase/database');
  await set(typingRef, isTyping ? { userId, timestamp: Date.now() } : null);
};

export const subscribeToTyping = (roomId, userId, callback) => {
  const typingRef = ref(db, `chats/${roomId}/typing`);
  onValue(typingRef, (snapshot) => {
    const data = snapshot.val();
    const others = data ? Object.entries(data)
      .filter(([id]) => id !== userId)
      .map(([id, val]) => val)
      : [];
    callback(others.length > 0);
  });
  return () => off(typingRef);
};
