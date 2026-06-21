import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, SafeAreaView, ScrollView,
  TouchableOpacity, ActivityIndicator, Alert,
} from 'react-native';
import { dealsAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { COLORS } from '../../constants/colors';
import { SIZES, SHADOWS } from '../../constants/theme';

const STATUS_STEPS = ['request_sent', 'negotiating', 'pending', 'approved', 'in_progress', 'submitted', 'completed'];

export default function DealDetailScreen({ route, navigation }) {
  const { dealId } = route.params;
  const { user } = useAuth();
  const [deal, setDeal] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    loadDeal();
  }, [dealId]);

  const loadDeal = async () => {
    try {
      const res = await dealsAPI.getDeal(dealId);
      setDeal(res.deal);
    } catch (err) {
      Alert.alert('Error', err.message);
      navigation.goBack();
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (newStatus, note) => {
    setUpdating(true);
    try {
      const res = await dealsAPI.updateDealStatus(dealId, newStatus, note);
      setDeal(res.deal);
    } catch (err) {
      Alert.alert('Error', err.message);
    } finally {
      setUpdating(false);
    }
  };

  const getAvailableActions = () => {
    if (!deal) return [];
    const isBrand = deal.brand?._id === user._id || deal.brand === user._id;
    const isCreator = deal.creator?._id === user._id || deal.creator === user._id;

    const actions = [];
    if (isBrand) {
      if (deal.status === 'request_sent') {
        actions.push({ label: 'Accept & Negotiate', action: () => updateStatus('negotiating'), color: COLORS.accent });
        actions.push({ label: 'Decline', action: () => updateStatus('cancelled'), color: '#888' });
      }
      if (deal.status === 'negotiating') {
        actions.push({ label: 'Approve Deal', action: () => updateStatus('pending'), color: COLORS.accent });
        actions.push({ label: 'Cancel', action: () => updateStatus('cancelled'), color: '#888' });
      }
      if (deal.status === 'pending') {
        actions.push({ label: 'Final Approval', action: () => updateStatus('approved'), color: COLORS.accent });
      }
      if (deal.status === 'submitted') {
        actions.push({ label: 'Mark Complete ✓', action: () => updateStatus('completed'), color: COLORS.status?.success || '#00C851' });
        actions.push({ label: 'Request Revision', action: () => updateStatus('in_progress', 'Please revise the content'), color: '#888' });
      }
    }
    if (isCreator) {
      if (deal.status === 'in_progress') {
        actions.push({ label: 'Submit for Review', action: () => updateStatus('submitted'), color: COLORS.accent });
      }
      if (['request_sent', 'negotiating'].includes(deal.status)) {
        actions.push({ label: 'Cancel Request', action: () => updateStatus('cancelled'), color: '#888' });
      }
    }
    if (deal.status === 'completed' && !deal.creatorRated && isCreator) {
      actions.push({ label: '⭐ Rate this Brand', action: () => navigation.navigate('Rating', { dealId: deal._id, rateeId: deal.brand._id || deal.brand }), color: COLORS.accent });
    }
    if (deal.status === 'completed' && !deal.brandRated && isBrand) {
      actions.push({ label: '⭐ Rate this Creator', action: () => navigation.navigate('Rating', { dealId: deal._id, rateeId: deal.creator._id || deal.creator }), color: COLORS.accent });
    }
    if (!['completed', 'cancelled', 'disputed'].includes(deal.status)) {
      actions.push({ label: '⚠️ File Dispute', action: () => navigation.navigate('Dispute', { dealId: deal._id }), color: '#FF4444' });
    }
    return actions;
  };

  if (loading) return <SafeAreaView style={styles.container}><ActivityIndicator size="large" color={COLORS.accent} style={{ flex: 1 }} /></SafeAreaView>;
  if (!deal) return null;

  const currentStepIndex = STATUS_STEPS.indexOf(deal.status);
  const isCompleted = deal.status === 'completed';
  const isCancelled = deal.status === 'cancelled';
  const isDisputed = deal.status === 'disputed';

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.back}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Deal Details</Text>
        <View style={{ width: 32 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.titleSection}>
          <Text style={styles.dealTitle}>{deal.title}</Text>
          <View style={[styles.statusBadge, { backgroundColor: (COLORS.deal[deal.status] || '#888') + '20' }]}>
            <Text style={[styles.statusText, { color: COLORS.deal[deal.status] || '#888' }]}>
              {deal.status.replace(/_/g, ' ').toUpperCase()}
            </Text>
          </View>
        </View>

        <View style={styles.amountCard}>
          <Text style={styles.amountLabel}>Deal Amount</Text>
          <Text style={styles.amount}>${deal.amount?.toLocaleString()}</Text>
          {deal.isExclusiveDeal && <Text style={styles.exclusiveTag}>⚡ EXCLUSIVE DEAL</Text>}
        </View>

        {!isCompleted && !isCancelled && !isDisputed && (
          <View style={styles.progressSection}>
            <Text style={styles.sectionTitle}>Progress</Text>
            <View style={styles.progressTrack}>
              {STATUS_STEPS.slice(0, 6).map((step, i) => (
                <View key={step} style={styles.progressStep}>
                  <View style={[styles.progressNode, i <= currentStepIndex && styles.progressNodeActive]}>
                    {i < currentStepIndex && <Text style={styles.progressCheck}>✓</Text>}
                    {i === currentStepIndex && <View style={styles.progressCurrent} />}
                  </View>
                  {i < STATUS_STEPS.length - 2 && (
                    <View style={[styles.progressLine, i < currentStepIndex && styles.progressLineActive]} />
                  )}
                  <Text style={[styles.progressLabel, i === currentStepIndex && styles.progressLabelActive]}>
                    {step.replace('_', '\n')}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        )}

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Description</Text>
          <Text style={styles.description}>{deal.description}</Text>
        </View>

        {deal.deliverables?.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Deliverables</Text>
            {deal.deliverables.map((d, i) => (
              <View key={i} style={styles.deliverable}>
                <Text style={styles.deliverableDot}>•</Text>
                <Text style={styles.deliverableText}>{d}</Text>
              </View>
            ))}
          </View>
        )}

        {deal.timeline && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Timeline</Text>
            <Text style={styles.description}>{deal.timeline} {deal.timelineUnit}</Text>
          </View>
        )}

        <View style={styles.partiesSection}>
          <View style={styles.partyCard}>
            <Text style={styles.partyLabel}>Creator</Text>
            <Text style={styles.partyName}>{deal.creator?.firstName} {deal.creator?.lastName}</Text>
            <Text style={styles.partyDetail}>{deal.creator?.creatorProfile?.niche}</Text>
          </View>
          <View style={styles.partySeparator} />
          <View style={styles.partyCard}>
            <Text style={styles.partyLabel}>Brand</Text>
            <Text style={styles.partyName}>{deal.brand?.brandProfile?.companyName}</Text>
            <Text style={styles.partyDetail}>{deal.brand?.brandProfile?.industry}</Text>
          </View>
        </View>

        <View style={styles.actionsSection}>
          {updating ? (
            <ActivityIndicator color={COLORS.accent} />
          ) : getAvailableActions().map((action, i) => (
            <TouchableOpacity
              key={i}
              style={[styles.actionButton, { borderColor: action.color }, i === 0 && { backgroundColor: action.color }]}
              onPress={action.action}
            >
              <Text style={[styles.actionText, i === 0 ? { color: '#fff' } : { color: action.color }]}>
                {action.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: SIZES.screenPadding, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  back: { fontSize: 24, color: COLORS.primary, fontWeight: '600', width: 32 },
  headerTitle: { fontSize: 17, fontWeight: '700', color: COLORS.primary },
  titleSection: { padding: SIZES.screenPadding, paddingBottom: 0 },
  dealTitle: { fontSize: 22, fontWeight: '700', color: COLORS.primary, marginBottom: 12 },
  statusBadge: { alignSelf: 'flex-start', borderRadius: SIZES.radiusFull, paddingHorizontal: 14, paddingVertical: 6, marginBottom: 8 },
  statusText: { fontSize: 12, fontWeight: '700', letterSpacing: 0.5 },
  amountCard: { margin: SIZES.screenPadding, backgroundColor: COLORS.primary, borderRadius: SIZES.radiusLg, padding: 20, alignItems: 'center' },
  amountLabel: { color: '#888', fontSize: 14, marginBottom: 4 },
  amount: { color: '#fff', fontSize: 40, fontWeight: '900' },
  exclusiveTag: { color: COLORS.accent, fontSize: 12, fontWeight: '700', marginTop: 8 },
  progressSection: { paddingHorizontal: SIZES.screenPadding, marginBottom: 24 },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: COLORS.primary, marginBottom: 12 },
  progressTrack: { flexDirection: 'row', alignItems: 'flex-start' },
  progressStep: { alignItems: 'center', flex: 1 },
  progressNode: { width: 24, height: 24, borderRadius: 12, borderWidth: 2, borderColor: COLORS.border, alignItems: 'center', justifyContent: 'center', backgroundColor: '#fff' },
  progressNodeActive: { borderColor: COLORS.accent, backgroundColor: COLORS.accent + '20' },
  progressCheck: { color: COLORS.accent, fontSize: 12, fontWeight: '700' },
  progressCurrent: { width: 8, height: 8, borderRadius: 4, backgroundColor: COLORS.accent },
  progressLine: { flex: 1, height: 2, backgroundColor: COLORS.border, marginTop: 11, width: '100%' },
  progressLineActive: { backgroundColor: COLORS.accent },
  progressLabel: { fontSize: 9, color: '#888', textAlign: 'center', marginTop: 4, lineHeight: 12 },
  progressLabelActive: { color: COLORS.accent, fontWeight: '700' },
  section: { paddingHorizontal: SIZES.screenPadding, marginBottom: 20 },
  description: { fontSize: 15, color: '#555', lineHeight: 22 },
  deliverable: { flexDirection: 'row', gap: 8, marginBottom: 8 },
  deliverableDot: { color: COLORS.accent, fontSize: 16, lineHeight: 22 },
  deliverableText: { flex: 1, fontSize: 15, color: '#555', lineHeight: 22 },
  partiesSection: { flexDirection: 'row', marginHorizontal: SIZES.screenPadding, backgroundColor: COLORS.surface, borderRadius: SIZES.radiusLg, padding: 16, marginBottom: 24 },
  partyCard: { flex: 1, alignItems: 'center' },
  partyLabel: { fontSize: 11, color: '#888', fontWeight: '600', marginBottom: 4, textTransform: 'uppercase' },
  partyName: { fontSize: 15, fontWeight: '700', color: COLORS.primary, textAlign: 'center' },
  partyDetail: { fontSize: 12, color: '#888', marginTop: 2, textAlign: 'center' },
  partySeparator: { width: 1, backgroundColor: COLORS.border, marginHorizontal: 16 },
  actionsSection: { paddingHorizontal: SIZES.screenPadding, gap: 10 },
  actionButton: { borderWidth: 1.5, borderRadius: SIZES.radiusLg, paddingVertical: 14, alignItems: 'center' },
  actionText: { fontSize: 15, fontWeight: '700' },
});
