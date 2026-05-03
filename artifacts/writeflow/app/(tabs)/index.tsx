import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import React, { useRef } from 'react';
import {
  Animated,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ScoreRing } from '@/components/ui/ScoreRing';
import { useApp } from '@/context/AppContext';
import { useColors } from '@/hooks/useColors';
import { docTypeColors, docTypeIcons } from '@/constants/theme';

function StatCard({ icon, value, label, color, glowColor }: {
  icon: React.ComponentProps<typeof Feather>['name'];
  value: string;
  label: string;
  color: string;
  glowColor?: string;
}) {
  const colors = useColors();
  return (
    <View style={[styles.statCard, {
      backgroundColor: colors.bgSecondary,
      borderColor: glowColor ? `${glowColor}40` : colors.borderDefault,
    }]}>
      <View style={[styles.statIconWrap, { backgroundColor: `${color}15` }]}>
        <Feather name={icon} size={18} color={color} />
      </View>
      <Text style={[styles.statValue, { color: colors.textPrimary, fontFamily: 'JetBrainsMono_400Regular' }]}>{value}</Text>
      <Text style={[styles.statLabel, { color: colors.textSecondary }]}>{label}</Text>
    </View>
  );
}

function DocumentCard({ doc, onPress }: { doc: any; onPress: () => void }) {
  const colors = useColors();
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const typeColor = docTypeColors[doc.type] || colors.accentPurple;
  const typeIcon = docTypeIcons[doc.type] || 'file-text';

  const preview = doc.content
    ? doc.content.substring(0, 80).trim() + (doc.content.length > 80 ? '...' : '')
    : 'Start writing...';

  const timeAgo = (dateStr: string) => {
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    return `${Math.floor(hrs / 24)}d ago`;
  };

  return (
    <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
      <TouchableOpacity
        onPress={() => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          onPress();
        }}
        onPressIn={() => Animated.spring(scaleAnim, { toValue: 0.98, useNativeDriver: true, damping: 20, stiffness: 400 }).start()}
        onPressOut={() => Animated.spring(scaleAnim, { toValue: 1, useNativeDriver: true, damping: 20, stiffness: 400 }).start()}
        activeOpacity={1}
        style={[styles.docCard, { backgroundColor: colors.bgSecondary, borderColor: colors.borderDefault }]}
      >
        <View style={[styles.docTypeBar, { backgroundColor: typeColor }]} />
        <View style={styles.docCardContent}>
          <View style={styles.docCardTop}>
            <View style={[styles.docIconWrap, { backgroundColor: `${typeColor}15` }]}>
              <Feather name={typeIcon as any} size={14} color={typeColor} />
            </View>
            <Text style={[styles.docTitle, { color: colors.textPrimary }]} numberOfLines={1}>{doc.title}</Text>
          </View>
          {preview !== 'Start writing...' && (
            <Text style={[styles.docPreview, { color: colors.textSecondary }]} numberOfLines={2}>{preview}</Text>
          )}
          <View style={styles.docMeta}>
            <Text style={[styles.docMetaText, { color: colors.textMuted, fontFamily: 'JetBrainsMono_400Regular' }]}>
              {doc.wordCount} words
            </Text>
            <Text style={[styles.docMetaText, { color: colors.textMuted }]}>{timeAgo(doc.updatedAt)}</Text>
            {doc.score > 0 && (
              <View style={[styles.scoreBadge, {
                backgroundColor: doc.score >= 80 ? `${colors.accentGreen}20` : doc.score >= 60 ? `${colors.accentAmber}20` : `${colors.accentRed}20`
              }]}>
                <Text style={[styles.scoreBadgeText, {
                  color: doc.score >= 80 ? colors.accentGreen : doc.score >= 60 ? colors.accentAmber : colors.accentRed,
                  fontFamily: 'JetBrainsMono_400Regular',
                }]}>{doc.score}</Text>
              </View>
            )}
          </View>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
}

export default function HomeScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { documents, userStats, todayTip, createDocument } = useApp();
  const [tipDismissed, setTipDismissed] = React.useState(false);

  const topPad = Platform.OS === 'web' ? 67 : insets.top;
  const bottomPad = Platform.OS === 'web' ? 34 : insets.bottom;

  const handleNewDoc = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    const doc = await createDocument('note');
    router.push(`/editor/${doc.id}`);
  };

  const recentDocs = documents.slice(0, 5);

  const greeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.bgPrimary }}
      contentContainerStyle={{ paddingTop: topPad, paddingBottom: bottomPad + 80 }}
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={[styles.greeting, { color: colors.textPrimary }]}>{greeting()}</Text>
          <Text style={[styles.date, { color: colors.textSecondary }]}>
            {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
          </Text>
        </View>
        <TouchableOpacity
          style={[styles.avatar, { backgroundColor: colors.accentPurpleDim, borderColor: colors.accentPurple }]}
          onPress={() => router.push('/(tabs)/profile')}
        >
          <Text style={{ fontSize: 16, fontWeight: '700', color: colors.accentPurple }}>A</Text>
        </TouchableOpacity>
      </View>

      {/* Stats row */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.statsRow}>
        <StatCard
          icon="zap"
          value={String(userStats.streak)}
          label="Day streak"
          color={colors.accentAmber}
          glowColor={colors.accentAmber}
        />
        <StatCard
          icon="edit-3"
          value={String(userStats.totalWords.toLocaleString())}
          label="Total words"
          color={colors.accentBlue}
        />
        <View style={[styles.statCard, { backgroundColor: colors.bgSecondary, borderColor: colors.borderDefault, alignItems: 'center' }]}>
          <ScoreRing score={userStats.avgScore || 84} size={56} strokeWidth={5} showLabel={false} />
          <Text style={[styles.statLabel, { color: colors.textSecondary, marginTop: 6 }]}>Avg score</Text>
        </View>
      </ScrollView>

      {/* New document CTA */}
      <TouchableOpacity
        onPress={handleNewDoc}
        activeOpacity={0.85}
        style={[styles.newDocCTA, { backgroundColor: colors.accentPurple }]}
      >
        <View style={{ flex: 1 }}>
          <Text style={styles.newDocTitle}>New Document</Text>
          <Text style={styles.newDocSubtitle}>Start writing with grammar assistance</Text>
        </View>
        <View style={styles.newDocIcon}>
          <Feather name="edit-2" size={24} color="#fff" />
        </View>
      </TouchableOpacity>

      {/* Recent documents */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Recent</Text>
          <TouchableOpacity onPress={() => router.push('/(tabs)/history')}>
            <Text style={[styles.seeAll, { color: colors.accentPurple }]}>See all</Text>
          </TouchableOpacity>
        </View>

        {recentDocs.length === 0 ? (
          <View style={[styles.emptyState, { backgroundColor: colors.bgSecondary, borderColor: colors.borderDefault }]}>
            <Feather name="file-text" size={32} color={colors.textMuted} />
            <Text style={[styles.emptyTitle, { color: colors.textSecondary }]}>No documents yet</Text>
            <Text style={[styles.emptySubtitle, { color: colors.textMuted }]}>Tap the button above to start writing</Text>
          </View>
        ) : (
          recentDocs.map(doc => (
            <DocumentCard
              key={doc.id}
              doc={doc}
              onPress={() => router.push(`/editor/${doc.id}`)}
            />
          ))
        )}
      </View>

      {/* Writing tip */}
      {!tipDismissed && (
        <View style={[styles.tipCard, { backgroundColor: colors.bgSecondary, borderColor: colors.borderDefault }]}>
          <View style={styles.tipHeader}>
            <View style={[styles.tipIcon, { backgroundColor: colors.accentPurpleDim }]}>
              <Feather name="book-open" size={14} color={colors.accentPurple} />
            </View>
            <Text style={[styles.tipLabel, { color: colors.accentPurple }]}>Writing Tip</Text>
            <TouchableOpacity onPress={() => setTipDismissed(true)} style={{ marginLeft: 'auto' }}>
              <Feather name="x" size={16} color={colors.textMuted} />
            </TouchableOpacity>
          </View>
          <Text style={[styles.tipText, { color: colors.textSecondary }]}>{todayTip}</Text>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  greeting: { fontSize: 22, fontWeight: '700' },
  date: { fontSize: 13, marginTop: 2 },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
  },
  statsRow: { paddingHorizontal: 20, paddingBottom: 4, gap: 12, flexDirection: 'row' },
  statCard: {
    width: 140,
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    gap: 6,
  },
  statIconWrap: { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  statValue: { fontSize: 26, fontWeight: '700', marginTop: 4 },
  statLabel: { fontSize: 12, marginTop: 2 },
  newDocCTA: {
    marginHorizontal: 20,
    marginTop: 20,
    marginBottom: 8,
    padding: 20,
    borderRadius: 20,
    flexDirection: 'row',
    alignItems: 'center',
  },
  newDocTitle: { fontSize: 18, fontWeight: '700', color: '#fff', marginBottom: 4 },
  newDocSubtitle: { fontSize: 13, color: 'rgba(255,255,255,0.7)' },
  newDocIcon: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  section: { paddingHorizontal: 20, marginTop: 24 },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 },
  sectionTitle: { fontSize: 18, fontWeight: '700' },
  seeAll: { fontSize: 14, fontWeight: '500' },
  docCard: {
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 10,
    flexDirection: 'row',
    overflow: 'hidden',
  },
  docTypeBar: { width: 3 },
  docCardContent: { flex: 1, padding: 14 },
  docCardTop: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 6 },
  docIconWrap: { width: 26, height: 26, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  docTitle: { fontSize: 15, fontWeight: '600', flex: 1 },
  docPreview: { fontSize: 13, lineHeight: 19, marginBottom: 10 },
  docMeta: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  docMetaText: { fontSize: 11 },
  scoreBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 99, marginLeft: 'auto' },
  scoreBadgeText: { fontSize: 11, fontWeight: '700' },
  emptyState: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 32,
    alignItems: 'center',
    gap: 8,
  },
  emptyTitle: { fontSize: 16, fontWeight: '600', marginTop: 8 },
  emptySubtitle: { fontSize: 13, textAlign: 'center' },
  tipCard: {
    marginHorizontal: 20,
    marginTop: 16,
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
  },
  tipHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 10 },
  tipIcon: { width: 28, height: 28, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  tipLabel: { fontSize: 12, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.5 },
  tipText: { fontSize: 14, lineHeight: 21 },
});
