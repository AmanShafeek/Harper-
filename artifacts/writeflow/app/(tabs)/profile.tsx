import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import React from 'react';
import {
  Platform,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
  useColorScheme,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useColors } from '@/hooks/useColors';
import { useApp } from '@/context/AppContext';

const achievements = [
  { id: 'streak7', icon: 'zap' as const, title: '7-Day Streak', earned: true, color: '#FBBF24' },
  { id: 'words1k', icon: 'edit-3' as const, title: 'First 1,000 Words', earned: true, color: '#34D399' },
  { id: 'grammar', icon: 'check-circle' as const, title: 'Grammar Master', earned: true, color: '#7C6AF7' },
  { id: 'perfect', icon: 'star' as const, title: 'Perfect Score', earned: false, color: '#8E8EA0' },
  { id: 'streak30', icon: 'trending-up' as const, title: '30-Day Streak', earned: false, color: '#8E8EA0' },
];

const settingsRows = [
  { icon: 'sliders' as const, label: 'Writing Preferences' },
  { icon: 'bell' as const, label: 'Notifications' },
  { icon: 'cpu' as const, label: 'Harper Engine Status' },
  { icon: 'lock' as const, label: 'Privacy Settings' },
  { icon: 'help-circle' as const, label: 'Help & Feedback' },
];

function StatBox({ label, value, sub }: { label: string; value: string; sub?: string }) {
  const colors = useColors();
  return (
    <View style={[styles.statBox, { backgroundColor: colors.bgSecondary, borderColor: colors.borderDefault }]}>
      <Text style={[styles.statValue, { color: colors.textPrimary, fontFamily: 'JetBrainsMono_400Regular' }]}>{value}</Text>
      <Text style={[styles.statLabel, { color: colors.textSecondary }]}>{label}</Text>
      {sub && <Text style={[styles.statSub, { color: colors.textMuted }]}>{sub}</Text>}
    </View>
  );
}

function WeeklyChart({ data }: { data: number[] }) {
  const colors = useColors();
  const max = Math.max(...data, 1);
  const days = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

  return (
    <View style={styles.chartContainer}>
      {data.map((val, i) => {
        const pct = val / max;
        const scoreColor = val > 500 ? colors.accentGreen : val > 200 ? colors.accentAmber : val > 0 ? colors.accentRed : colors.muted;
        return (
          <View key={i} style={styles.chartBar}>
            <View style={[styles.chartBarFill, { height: Math.max(pct * 80, val > 0 ? 4 : 0), backgroundColor: scoreColor }]} />
            <Text style={[styles.chartDay, { color: colors.textMuted }]}>{days[i]}</Text>
          </View>
        );
      })}
    </View>
  );
}

export default function ProfileScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { userStats, documents } = useApp();
  const colorScheme = useColorScheme();

  const topPad = Platform.OS === 'web' ? 67 : insets.top;
  const bottomPad = Platform.OS === 'web' ? 34 : insets.bottom;

  const xpProgress = userStats.xp % 3000;
  const xpForLevel = 3000;

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.bgPrimary }}
      contentContainerStyle={{ paddingTop: topPad + 8, paddingBottom: bottomPad + 80 }}
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <View style={styles.header}>
        <Text style={[styles.headerTitle, { color: colors.textPrimary }]}>Profile</Text>
      </View>

      {/* Profile card */}
      <View style={[styles.profileCard, { backgroundColor: colors.bgSecondary, borderColor: colors.borderDefault }]}>
        <View style={styles.profileCardContent}>
          <View style={[styles.avatar, { backgroundColor: colors.accentPurple }]}>
            <Text style={styles.avatarText}>A</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.profileName, { color: colors.textPrimary }]}>Alex</Text>
            <Text style={[styles.profileLevel, { color: colors.textSecondary }]}>
              Level {userStats.level} · {userStats.englishLevel.charAt(0).toUpperCase() + userStats.englishLevel.slice(1)} Writer
            </Text>
            <View style={{ marginTop: 10 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 }}>
                <Text style={{ fontSize: 11, color: colors.textMuted }}>Level {userStats.level}</Text>
                <Text style={{ fontSize: 11, color: colors.textMuted, fontFamily: 'JetBrainsMono_400Regular' }}>
                  {xpProgress.toLocaleString()} / {xpForLevel.toLocaleString()} XP
                </Text>
              </View>
              <View style={[styles.xpTrack, { backgroundColor: colors.muted }]}>
                <View style={[styles.xpFill, {
                  backgroundColor: colors.accentPurple,
                  width: `${(xpProgress / xpForLevel) * 100}%`,
                }]} />
              </View>
            </View>
          </View>
        </View>
      </View>

      {/* Stats grid */}
      <View style={styles.statsGrid}>
        <StatBox label="Total Words" value={userStats.totalWords.toLocaleString()} />
        <StatBox label="Avg Score" value={`${userStats.avgScore || 81}/100`} />
        <StatBox label="Day Streak" value={String(userStats.streak)} sub="days" />
        <StatBox label="Docs Created" value={String(documents.length)} />
        <StatBox label="Errors Fixed" value={String(userStats.errorsFixed)} />
        <StatBox label="AI Rewrites" value={String(userStats.aiRewrites)} />
      </View>

      {/* Weekly chart */}
      <View style={[styles.card, { backgroundColor: colors.bgSecondary, borderColor: colors.borderDefault }]}>
        <Text style={[styles.cardTitle, { color: colors.textPrimary, marginBottom: 16 }]}>Weekly Activity</Text>
        <WeeklyChart data={userStats.weeklyWords} />
      </View>

      {/* Achievements */}
      <View style={[styles.card, { backgroundColor: colors.bgSecondary, borderColor: colors.borderDefault }]}>
        <Text style={[styles.cardTitle, { color: colors.textPrimary, marginBottom: 14 }]}>Achievements</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -4 }}>
          {achievements.map(a => (
            <View
              key={a.id}
              style={[
                styles.achievement,
                {
                  backgroundColor: a.earned ? `${a.color}15` : colors.bgOverlay,
                  borderColor: a.earned ? `${a.color}40` : colors.borderSubtle,
                },
              ]}
            >
              <View style={[styles.achievementIcon, { backgroundColor: a.earned ? `${a.color}25` : colors.muted }]}>
                <Feather name={a.icon} size={20} color={a.earned ? a.color : colors.textMuted} />
              </View>
              <Text style={[styles.achievementTitle, { color: a.earned ? colors.textPrimary : colors.textMuted }]}>
                {a.title}
              </Text>
              {!a.earned && (
                <View style={[styles.lockedBadge, { backgroundColor: colors.muted }]}>
                  <Feather name="lock" size={10} color={colors.textMuted} />
                </View>
              )}
            </View>
          ))}
        </ScrollView>
      </View>

      {/* Grammar rules learned */}
      <View style={[styles.card, { backgroundColor: colors.bgSecondary, borderColor: colors.borderDefault }]}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>Grammar Rules Learned</Text>
          <Text style={[styles.rulesCount, { color: colors.accentPurple, fontFamily: 'JetBrainsMono_400Regular' }]}>
            {userStats.learnedRules.length} / 50
          </Text>
        </View>
        <View style={[styles.rulesTrack, { backgroundColor: colors.muted, marginTop: 12 }]}>
          <View style={[styles.rulesFill, {
            backgroundColor: colors.accentPurple,
            width: `${(userStats.learnedRules.length / 50) * 100}%`,
          }]} />
        </View>
      </View>

      {/* Settings */}
      <View style={[styles.card, { backgroundColor: colors.bgSecondary, borderColor: colors.borderDefault }]}>
        <Text style={[styles.cardTitle, { color: colors.textPrimary, marginBottom: 4 }]}>Settings</Text>
        {settingsRows.map((row, i) => (
          <TouchableOpacity
            key={row.label}
            onPress={() => Haptics.selectionAsync()}
            style={[
              styles.settingsRow,
              i < settingsRows.length - 1 && { borderBottomWidth: 1, borderBottomColor: colors.borderSubtle },
            ]}
          >
            <View style={[styles.settingsIcon, { backgroundColor: colors.bgOverlay }]}>
              <Feather name={row.icon} size={16} color={colors.textSecondary} />
            </View>
            <Text style={[styles.settingsLabel, { color: colors.textPrimary }]}>{row.label}</Text>
            <Feather name="chevron-right" size={16} color={colors.textMuted} />
          </TouchableOpacity>
        ))}

        {/* Appearance toggle */}
        <View style={[styles.settingsRow, { borderTopWidth: 1, borderTopColor: colors.borderSubtle }]}>
          <View style={[styles.settingsIcon, { backgroundColor: colors.bgOverlay }]}>
            <Feather name={colorScheme === 'dark' ? 'moon' : 'sun'} size={16} color={colors.textSecondary} />
          </View>
          <Text style={[styles.settingsLabel, { color: colors.textPrimary }]}>Dark Mode</Text>
          <Switch
            value={colorScheme === 'dark'}
            thumbColor={colors.accentPurple}
            trackColor={{ false: colors.muted, true: `${colors.accentPurple}60` }}
          />
        </View>
      </View>

      {/* Harper Engine Status */}
      <View style={[styles.card, { backgroundColor: colors.bgSecondary, borderColor: colors.borderDefault }]}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 14 }}>
          <View style={[styles.statusDot, { backgroundColor: colors.accentGreen }]} />
          <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>Harper Engine</Text>
        </View>
        <View style={{ gap: 10 }}>
          {[
            { label: 'Status', value: 'Active', color: colors.accentGreen },
            { label: 'Version', value: '0.25.1', color: colors.textPrimary },
            { label: 'Grammar rules', value: '127 loaded', color: colors.textPrimary },
            { label: 'Avg response', value: '~4ms', color: colors.textPrimary },
            { label: 'Mode', value: 'Offline-first', color: colors.accentBlue },
          ].map(row => (
            <View key={row.label} style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Text style={{ fontSize: 13, color: colors.textSecondary }}>{row.label}</Text>
              <Text style={{ fontSize: 13, color: row.color, fontWeight: '500', fontFamily: 'JetBrainsMono_400Regular' }}>{row.value}</Text>
            </View>
          ))}
        </View>
        <View style={[styles.harperNote, { backgroundColor: colors.bgOverlay, marginTop: 14 }]}>
          <Feather name="lock" size={12} color={colors.accentGreen} />
          <Text style={{ fontSize: 12, color: colors.textSecondary, flex: 1 }}>
            Harper is open-source and runs 100% on your device. Your writing stays private.
          </Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: 20,
    paddingBottom: 16,
  },
  headerTitle: { fontSize: 28, fontWeight: '800' },
  profileCard: {
    marginHorizontal: 20,
    marginBottom: 16,
    borderRadius: 20,
    borderWidth: 1,
    padding: 20,
  },
  profileCardContent: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { fontSize: 26, fontWeight: '800', color: '#fff' },
  profileName: { fontSize: 20, fontWeight: '700' },
  profileLevel: { fontSize: 13, marginTop: 2 },
  xpTrack: { height: 6, borderRadius: 3, overflow: 'hidden' },
  xpFill: { height: 6, borderRadius: 3 },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 20,
    gap: 10,
    marginBottom: 14,
  },
  statBox: {
    width: '30.5%',
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    gap: 4,
  },
  statValue: { fontSize: 20, fontWeight: '800' },
  statLabel: { fontSize: 11 },
  statSub: { fontSize: 11 },
  card: {
    marginHorizontal: 20,
    marginBottom: 14,
    borderRadius: 20,
    borderWidth: 1,
    padding: 20,
  },
  cardTitle: { fontSize: 17, fontWeight: '700' },
  chartContainer: { flexDirection: 'row', alignItems: 'flex-end', height: 96, gap: 6 },
  chartBar: { flex: 1, alignItems: 'center', gap: 6 },
  chartBarFill: { width: '100%', borderRadius: 4 },
  chartDay: { fontSize: 10 },
  achievement: {
    width: 100,
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: 'center',
    marginRight: 10,
    gap: 8,
    position: 'relative',
  },
  achievementIcon: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
  achievementTitle: { fontSize: 11, fontWeight: '600', textAlign: 'center' },
  lockedBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 18,
    height: 18,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rulesCount: { fontSize: 16, fontWeight: '700' },
  rulesTrack: { height: 6, borderRadius: 3, overflow: 'hidden' },
  rulesFill: { height: 6, borderRadius: 3 },
  settingsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingVertical: 14,
  },
  settingsIcon: { width: 32, height: 32, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  settingsLabel: { flex: 1, fontSize: 15 },
  statusDot: { width: 8, height: 8, borderRadius: 4 },
  harperNote: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    padding: 12,
    borderRadius: 10,
  },
});
