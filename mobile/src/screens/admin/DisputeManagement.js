import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, SafeAreaView, FlatList,
  TouchableOpacity, ActivityIndicator, Alert, TextInput, Modal, ScrollView,
} from 'react-native';
import { adminAPI } from '../../services/api';
import { COLORS } from '../../constants/colors';
import { SIZES, SHADOWS } from '../../constants/theme';

const RESOLUTION_OPTIONS = [
  { value: 'resolved_creator', label: 'Favor Creator', color: '#2196F3' },
  { value: 'resolved_brand', label: 'Favor Brand', color: '#FF6B00' },
  { value: 'resolved_mutual', label: 'Mutual Resolution', color: '#4CAF50' },
  { value: 'closed', label: 'Close (No Action)', color: '#888' },
];

export default function DisputeManagement() {
  const [disputes, setDisputes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedDispute, setSelectedDispute] = useState(null);
  const [resolution, setResolution] = useState('');
  const [adminNotes, setAdminNotes] = useState('');
  const [resolvingStatus, setResolvingStatus] = useState('');
  const [resolving, setResolving] = useState(false);

  const load = async () => {
    try {
      const res = await adminAPI.getDisputes({ status: 'open' });
      setDisputes(res.disputes || []);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const resolveDispute = async () => {
    if (!resolvingStatus) return Alert.alert('Required', 'Select a resolution');
    setResolving(true);
    try {
      await adminAPI.resolveDispute(selectedDispute._id, {
        status: resolvingStatus, resolution, adminNotes,
      });
      setDisputes(prev => prev.filter(d => d._id !== selectedDispute._id));
      setSelectedDispute(null);
      Alert.alert('Resolved', 'Dispute has been resolved and parties notified.');
    } catch (err) {
      Alert.alert('Error', err.message);
    } finally {
      setResolving(false);
    }
  };

  const PRIORITY_COLOR = { low: '#888', medium: '#FF8800', high: '#FF4444' };

  const renderDispute = ({ item }) => (
    <TouchableOpacity style={styles.disputeCard} onPress={() => setSelectedDispute(item)}>
      <View style={styles.disputeHeader}>
        <View style={[styles.priorityDot, { backgroundColor: PRIORITY_COLOR[item.priority] || '#888' }]} />
        <Text style={styles.disputeTitle} numberOfLines={1}>{item.title}</Text>
        <Text style={styles.disputeType}>{item.type?.replace(/_/g, ' ')}</Text>
      </View>
      <View style={styles.disputeParties}>
        <Text style={styles.partyText}>From: {item.submittedBy?.firstName} {item.submittedBy?.lastName}</Text>
        <Text style={styles.partyText}>Against: {item.againstUser?.brandProfile?.companyName || `${item.againstUser?.firstName} ${item.againstUser?.lastName}`}</Text>
      </View>
      <Text style={styles.dealInfo}>Deal: {item.deal?.title} • ${item.deal?.amount}</Text>
      <Text style={styles.disputeDate}>{new Date(item.createdAt).toLocaleDateString()}</Text>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Open Disputes</Text>
        <Text style={styles.count}>{disputes.length} pending</Text>
      </View>

      {loading ? (
        <ActivityIndicator size="large" color={COLORS.accent} style={{ flex: 1 }} />
      ) : (
        <FlatList
          data={disputes}
          keyExtractor={item => item._id}
          renderItem={renderDispute}
          contentContainerStyle={styles.list}
          ListEmptyComponent={<View style={styles.empty}><Text style={styles.emptyIcon}>⚖️</Text><Text style={styles.emptyText}>No open disputes</Text></View>}
        />
      )}

      <Modal visible={!!selectedDispute} animationType="slide" presentationStyle="pageSheet">
        {selectedDispute && (
          <SafeAreaView style={styles.modalContainer}>
            <View style={styles.modalHeader}>
              <TouchableOpacity onPress={() => setSelectedDispute(null)}>
                <Text style={styles.closeBtn}>✕</Text>
              </TouchableOpacity>
              <Text style={styles.modalTitle}>Resolve Dispute</Text>
              <View style={{ width: 32 }} />
            </View>
            <ScrollView contentContainerStyle={styles.modalContent}>
              <Text style={styles.disputeDetailTitle}>{selectedDispute.title}</Text>
              <Text style={styles.disputeDetailDesc}>{selectedDispute.description}</Text>

              <Text style={styles.resolveLabel}>Resolution *</Text>
              <View style={styles.resolutionOptions}>
                {RESOLUTION_OPTIONS.map(opt => (
                  <TouchableOpacity
                    key={opt.value}
                    style={[styles.resolutionOpt, resolvingStatus === opt.value && { backgroundColor: opt.color, borderColor: opt.color }]}
                    onPress={() => setResolvingStatus(opt.value)}
                  >
                    <Text style={[styles.resolutionOptText, resolvingStatus === opt.value && { color: '#fff' }]}>{opt.label}</Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={styles.resolveLabel}>Resolution Notes</Text>
              <TextInput
                style={styles.notesInput}
                value={resolution}
                onChangeText={setResolution}
                placeholder="Explain the resolution decision..."
                placeholderTextColor="#888"
                multiline
              />

              <Text style={styles.resolveLabel}>Internal Admin Notes</Text>
              <TextInput
                style={styles.notesInput}
                value={adminNotes}
                onChangeText={setAdminNotes}
                placeholder="Internal notes (not shown to users)..."
                placeholderTextColor="#888"
                multiline
              />

              <TouchableOpacity
                style={[styles.resolveBtn, resolving && { opacity: 0.6 }]}
                onPress={resolveDispute}
                disabled={resolving}
              >
                {resolving ? <ActivityIndicator color="#fff" /> : <Text style={styles.resolveBtnText}>Submit Resolution</Text>}
              </TouchableOpacity>
            </ScrollView>
          </SafeAreaView>
        )}
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: SIZES.screenPadding },
  title: { fontSize: 22, fontWeight: '700', color: COLORS.primary },
  count: { color: '#FF4444', fontWeight: '700', fontSize: 14 },
  list: { paddingHorizontal: SIZES.screenPadding, paddingBottom: 32 },
  disputeCard: { backgroundColor: COLORS.surface, borderRadius: SIZES.radiusMd, padding: 14, marginBottom: 12, ...SHADOWS.sm },
  disputeHeader: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 8 },
  priorityDot: { width: 10, height: 10, borderRadius: 5 },
  disputeTitle: { flex: 1, fontSize: 15, fontWeight: '700', color: COLORS.primary },
  disputeType: { fontSize: 11, color: '#888', textTransform: 'capitalize' },
  disputeParties: { gap: 4, marginBottom: 8 },
  partyText: { fontSize: 13, color: '#555' },
  dealInfo: { fontSize: 13, color: COLORS.accent, fontWeight: '500' },
  disputeDate: { fontSize: 11, color: '#888', marginTop: 6 },
  empty: { alignItems: 'center', paddingTop: 80 },
  emptyIcon: { fontSize: 48, marginBottom: 12 },
  emptyText: { fontSize: 16, color: '#888' },
  modalContainer: { flex: 1, backgroundColor: COLORS.background },
  modalHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: SIZES.screenPadding, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  closeBtn: { fontSize: 18, color: '#888', width: 32 },
  modalTitle: { fontSize: 17, fontWeight: '700', color: COLORS.primary },
  modalContent: { padding: SIZES.screenPadding },
  disputeDetailTitle: { fontSize: 18, fontWeight: '700', color: COLORS.primary, marginBottom: 8 },
  disputeDetailDesc: { fontSize: 14, color: '#555', lineHeight: 22, marginBottom: 24 },
  resolveLabel: { fontSize: 14, fontWeight: '600', color: COLORS.primary, marginBottom: 10, marginTop: 16 },
  resolutionOptions: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  resolutionOpt: { paddingHorizontal: 14, paddingVertical: 10, borderRadius: SIZES.radiusMd, borderWidth: 1.5, borderColor: COLORS.border },
  resolutionOptText: { fontSize: 13, color: COLORS.primary, fontWeight: '600' },
  notesInput: { backgroundColor: COLORS.surface, borderWidth: 1.5, borderColor: COLORS.border, borderRadius: SIZES.radiusMd, padding: 12, fontSize: 14, color: COLORS.primary, height: 80, textAlignVertical: 'top' },
  resolveBtn: { backgroundColor: COLORS.accent, borderRadius: SIZES.radiusLg, paddingVertical: 16, alignItems: 'center', marginTop: 24 },
  resolveBtnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
});
