import { Feather } from '@expo/vector-icons';
import React, { useEffect, useRef } from 'react';
import {
  Animated,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useColors } from '@/hooks/useColors';
import { useApp } from '@/context/AppContext';
import { ScoreRing, ScoreBar } from '@/components/ui/ScoreRing';

const toneAttributes = [
  { key: 'confidence', label: 'Confidence', icon: 'trending-up' as const, value: 82, emoji_label: 'Strong voice' },
  { key: 'emotion', label: 'Emotion', icon: 'heart' as const, value: 22, emoji_label: 'Neutral' },
  { key: 'clarity', label: 'Clarity', icon: 'eye' as const, value: 60, emoji_label: 'Decent' },
  { key: 'urgency', label: 'Urgency', icon: 'clock' as const, value: 40, emoji_label: 'Moderate' },
];

function ToneBar({ value }: { value: number }) {
  const colors = useColors();
  const thumbAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.spring(thumbAnim, {
      toValue: value,
      useNativeDriver: false,
      damping: 20,
      stiffness: 150,
    }).start();
  }, [value]);

  const thumbLeft = thumbAnim.interpolate({
    inputRange: [0, 100],
    outputRange: ['0%', '95%'],
  });

  return (
    <View style={{ marginBottom: 24 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 }}>
        <Text style={{ fontSize: 12, color: colors.accentBlue, fontWeight: '500' }}>Formal</Text>
        <Text style={{ fontSize: 12, color: colors.textMuted }}>Neutral</Text>
        <Text style={{ fontSize: 12, color: colors.accentAmber, fontWeight: '500' }}>Casual</Text>
      </View>
      <View style={{ height: 8, borderRadius: 4, backgroundColor: colors.muted, position: 'relative' }}>
        <Animated.View
          style={{
            position: 'absolute',
            left: thumbLeft,
            top: -4,
            width: 16,
            height: 16,
            borderRadius: 8,
            backgroundColor: colors.accentPurple,
            borderWidth: 2,
            borderColor: colors.bgPrimary,
            shadowColor: colors.accentPurple,
            shadowOpacity: 0.4,
            shadowRadius: 8,
            elevation: 4,
          }}
        />
      </View>
      <Text style={{ fontSize: 22, fontWeight: '700', color: colors.textPrimary, textAlign: 'center', marginTop: 14 }}>
        {value < 33 ? 'Professional' : value < 66 ? 'Conversational' : 'Casual'}
      </Text>
    </View>
  );
}

function ToneCard({ attr }: { attr: typeof toneAttributes[0] }) {
  const colors = useColors();
  return (
    <View style={[styles.toneCard, { backgroundColor: colors.bgSecondary, borderColor: colors.borderDefault }]}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 10 }}>
        <Feather name={attr.icon} size={14} color={colors.accentPurple} />
        <Text style={[styles.toneCardTitle, { color: colors.textSecondary }]}>{attr.label}</Text>
      </View>
      <View style={[styles.toneBarTrack, { backgroundColor: colors.muted }]}>
        <View style={[styles.toneBarFill, { width: `${attr.value}%`, backgroundColor: colors.accentPurple }]} />
      </View>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 6 }}>
        <Text style={{ fontSize: 11, color: colors.textSecondary }}>{attr.emoji_label}</Text>
        <Text style={[styles.toneValue, { color: colors.textPrimary, fontFamily: 'JetBrainsMono_400Regular' }]}>
          {attr.value}%
        </Text>
      </View>
    </View>
  );
}

const flaggedSentences = [
  { type: 'error', text: 'There are many ways to approach this problem...', reason: 'Weak construction' },
  { type: 'warning', text: 'This is a very very important consideration...', reason: 'Redundant intensifier' },
  { type: 'ok', text: 'The solution works efficiently.', reason: 'Clear and direct' },
];

export default function InsightsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { documents } = useApp();

  const topPad = Platform.OS === 'web' ? 67 : insets.top;
  const bottomPad = Platform.OS === 'web' ? 34 : insets.bottom;

  const overallScore = documents.length > 0
    ? Math.round(documents.reduce((acc, d) => acc + d.score, 0) / documents.length)
    : 78;

  const totalWords = documents.reduce((acc, d) => acc + d.wordCount, 0);

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.bgPrimary }}
      contentContainerStyle={{ paddingTop: topPad + 8, paddingBottom: bottomPad + 80 }}
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <View style={styles.header}>
        <Text style={[styles.headerTitle, { color: colors.textPrimary }]}>Insights</Text>
        <View style={[styles.badge, { backgroundColor: colors.accentPurpleDim }]}>
          <Feather name="activity" size={12} color={colors.accentPurple} />
          <Text style={[styles.badgeText, { color: colors.accentPurple }]}>Live analysis</Text>
        </View>
      </View>

      {/* Overall score */}
      <View style={[styles.card, { backgroundColor: colors.bgSecondary, borderColor: colors.borderDefault }]}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 20 }}>
          <ScoreRing score={overallScore} size={80} />
          <View style={{ flex: 1 }}>
            <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>Writing Score</Text>
            <Text style={[styles.cardSubtitle, { color: colors.textSecondary }]}>
              Based on {documents.length} {documents.length === 1 ? 'document' : 'documents'}
            </Text>
            <View style={[styles.scoreBadge, {
              backgroundColor: overallScore >= 80 ? `${colors.accentGreen}20` : `${colors.accentAmber}20`,
              marginTop: 8,
            }]}>
              <Text style={{
                fontSize: 12,
                color: overallScore >= 80 ? colors.accentGreen : colors.accentAmber,
                fontWeight: '600',
              }}>
                {overallScore >= 80 ? 'Excellent' : overallScore >= 60 ? 'Good' : 'Needs work'}
              </Text>
            </View>
          </View>
        </View>
      </View>

      {/* Tone detector */}
      <View style={[styles.card, { backgroundColor: colors.bgSecondary, borderColor: colors.borderDefault }]}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 16 }}>
          <Feather name="bar-chart-2" size={18} color={colors.accentPurple} />
          <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>Tone Detector</Text>
        </View>
        <ToneBar value={35} />
      </View>

      {/* Tone breakdown */}
      <View style={[styles.card, { backgroundColor: colors.bgSecondary, borderColor: colors.borderDefault }]}>
        <Text style={[styles.cardTitle, { color: colors.textPrimary, marginBottom: 14 }]}>Tone Breakdown</Text>
        <View style={styles.toneGrid}>
          {toneAttributes.map(a => <ToneCard key={a.key} attr={a} />)}
        </View>
      </View>

      {/* Score breakdown */}
      <View style={[styles.card, { backgroundColor: colors.bgSecondary, borderColor: colors.borderDefault }]}>
        <Text style={[styles.cardTitle, { color: colors.textPrimary, marginBottom: 14 }]}>Score Breakdown</Text>
        <ScoreBar
          grammar={Math.min(overallScore + 5, 100)}
          clarity={Math.max(overallScore - 10, 20)}
          style={Math.max(overallScore - 20, 20)}
          readability={Math.min(overallScore + 10, 100)}
        />
      </View>

      {/* Readability */}
      <View style={[styles.card, { backgroundColor: colors.bgSecondary, borderColor: colors.borderDefault }]}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 14 }}>
          <Feather name="book" size={18} color={colors.accentBlue} />
          <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>Readability</Text>
        </View>
        <Text style={[styles.gradeText, { color: colors.textPrimary, fontFamily: 'JetBrainsMono_400Regular' }]}>Grade 9</Text>
        <Text style={[styles.gradeSubtext, { color: colors.textSecondary }]}>Flesch-Kincaid Reading Ease</Text>
        <View style={[styles.readabilityBar, { backgroundColor: colors.muted, marginTop: 12 }]}>
          <View style={[styles.readabilityFill, { backgroundColor: colors.accentBlue, width: '60%' }]} />
        </View>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 6 }}>
          <Text style={{ fontSize: 11, color: colors.textMuted }}>Simple</Text>
          <Text style={{ fontSize: 11, color: colors.textMuted }}>Complex</Text>
        </View>
        <View style={[styles.comparisonBox, { backgroundColor: colors.bgOverlay }]}>
          <Feather name="info" size={14} color={colors.accentBlue} />
          <Text style={[styles.comparisonText, { color: colors.textSecondary }]}>
            Similar to articles in major newspapers
          </Text>
        </View>
      </View>

      {/* Sentence analysis */}
      <View style={[styles.card, { backgroundColor: colors.bgSecondary, borderColor: colors.borderDefault }]}>
        <Text style={[styles.cardTitle, { color: colors.textPrimary, marginBottom: 14 }]}>Sentence Analysis</Text>
        {flaggedSentences.map((s, i) => {
          const color = s.type === 'error' ? colors.accentRed : s.type === 'warning' ? colors.accentAmber : colors.accentGreen;
          return (
            <View key={i} style={[styles.sentenceRow, { borderLeftColor: color }]}>
              <Text style={[styles.sentenceText, { color: colors.textPrimary }]} numberOfLines={2}>{s.text}</Text>
              <Text style={[styles.sentenceReason, { color: colors.textSecondary }]}>{s.reason}</Text>
            </View>
          );
        })}
      </View>

      {/* Words written */}
      <View style={[styles.card, { backgroundColor: colors.bgSecondary, borderColor: colors.borderDefault }]}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 }}>
          <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>Words Written</Text>
          <Text style={[styles.statBig, { color: colors.textPrimary, fontFamily: 'JetBrainsMono_400Regular' }]}>
            {totalWords.toLocaleString()}
          </Text>
        </View>
        <Text style={[styles.cardSubtitle, { color: colors.textSecondary }]}>
          Across {documents.length} {documents.length === 1 ? 'document' : 'documents'}
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingBottom: 16,
  },
  headerTitle: { fontSize: 28, fontWeight: '800' },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 99,
  },
  badgeText: { fontSize: 12, fontWeight: '600' },
  card: {
    marginHorizontal: 20,
    marginBottom: 14,
    borderRadius: 20,
    borderWidth: 1,
    padding: 20,
  },
  cardTitle: { fontSize: 17, fontWeight: '700' },
  cardSubtitle: { fontSize: 13, marginTop: 2 },
  scoreBadge: { alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 99 },
  toneGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  toneCard: {
    width: '47%',
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
  },
  toneCardTitle: { fontSize: 12, fontWeight: '500' },
  toneBarTrack: { height: 4, borderRadius: 2, overflow: 'hidden' },
  toneBarFill: { height: 4, borderRadius: 2 },
  toneValue: { fontSize: 13, fontWeight: '700' },
  gradeText: { fontSize: 36, fontWeight: '700' },
  gradeSubtext: { fontSize: 13, marginTop: 2 },
  readabilityBar: { height: 6, borderRadius: 3, overflow: 'hidden' },
  readabilityFill: { height: 6, borderRadius: 3 },
  comparisonBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 12,
    borderRadius: 10,
    marginTop: 12,
  },
  comparisonText: { fontSize: 13 },
  sentenceRow: {
    borderLeftWidth: 3,
    paddingLeft: 12,
    marginBottom: 12,
    gap: 4,
  },
  sentenceText: { fontSize: 14, lineHeight: 20 },
  sentenceReason: { fontSize: 12 },
  statBig: { fontSize: 24, fontWeight: '800' },
});
