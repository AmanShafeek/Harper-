import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import React, { useState } from 'react';
import {
  Alert,
  Animated,
  FlatList,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp, type DocType } from '@/context/AppContext';
import { useColors } from '@/hooks/useColors';
import { docTypeColors, docTypeIcons } from '@/constants/theme';

const filters: Array<{ id: string; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'essay', label: 'Essays' },
  { id: 'email', label: 'Emails' },
  { id: 'note', label: 'Notes' },
  { id: 'social', label: 'Social' },
  { id: 'creative', label: 'Creative' },
];

function DocListItem({ doc, onPress, onDelete }: { doc: any; onPress: () => void; onDelete: () => void }) {
  const colors = useColors();
  const typeColor = docTypeColors[doc.type] || colors.accentPurple;
  const typeIcon = docTypeIcons[doc.type] || 'file-text';
  const scaleAnim = React.useRef(new Animated.Value(1)).current;

  const preview = doc.content?.substring(0, 100).trim() || 'Empty document';

  const timeStr = new Date(doc.updatedAt).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });

  return (
    <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
      <TouchableOpacity
        onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); onPress(); }}
        onPressIn={() => Animated.spring(scaleAnim, { toValue: 0.98, useNativeDriver: true, damping: 20, stiffness: 400 }).start()}
        onPressOut={() => Animated.spring(scaleAnim, { toValue: 1, useNativeDriver: true, damping: 20, stiffness: 400 }).start()}
        onLongPress={() => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
          Alert.alert('Delete Document', `Delete "${doc.title}"? This cannot be undone.`, [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Delete', style: 'destructive', onPress: onDelete },
          ]);
        }}
        activeOpacity={1}
        style={[styles.docItem, { backgroundColor: colors.bgSecondary, borderColor: colors.borderDefault }]}
      >
        <View style={[styles.typeBar, { backgroundColor: typeColor }]} />
        <View style={[styles.iconWrap, { backgroundColor: `${typeColor}15` }]}>
          <Feather name={typeIcon as any} size={16} color={typeColor} />
        </View>
        <View style={styles.docInfo}>
          <Text style={[styles.docTitle, { color: colors.textPrimary }]} numberOfLines={1}>{doc.title}</Text>
          <Text style={[styles.docPreview, { color: colors.textSecondary }]} numberOfLines={2}>{preview}</Text>
          <View style={styles.docMeta}>
            <Text style={[styles.metaText, { color: colors.textMuted, fontFamily: 'JetBrainsMono_400Regular' }]}>{doc.wordCount} words</Text>
            <Text style={[styles.metaText, { color: colors.textMuted }]}>{timeStr}</Text>
            {doc.score > 0 && (
              <View style={[styles.badge, {
                backgroundColor: doc.score >= 80 ? `${colors.accentGreen}20` : `${colors.accentAmber}20`,
              }]}>
                <Text style={[styles.badgeText, {
                  color: doc.score >= 80 ? colors.accentGreen : colors.accentAmber,
                  fontFamily: 'JetBrainsMono_400Regular',
                }]}>{doc.score}</Text>
              </View>
            )}
          </View>
        </View>
        <Feather name="chevron-right" size={16} color={colors.textMuted} />
      </TouchableOpacity>
    </Animated.View>
  );
}

export default function HistoryScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { documents, deleteDocument, createDocument } = useApp();
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [searchVisible, setSearchVisible] = useState(false);

  const topPad = Platform.OS === 'web' ? 67 : insets.top;
  const bottomPad = Platform.OS === 'web' ? 34 : insets.bottom;

  const filtered = documents.filter(d => {
    if (filter !== 'all' && d.type !== filter) return false;
    if (search && !d.title.toLowerCase().includes(search.toLowerCase()) && !d.content.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  return (
    <View style={{ flex: 1, backgroundColor: colors.bgPrimary }}>
      <View style={[styles.header, { paddingTop: topPad + 8 }]}>
        <Text style={[styles.headerTitle, { color: colors.textPrimary }]}>Documents</Text>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <TouchableOpacity
            onPress={() => setSearchVisible(v => !v)}
            style={[styles.iconBtn, { backgroundColor: colors.bgSecondary, borderColor: colors.borderDefault }]}
          >
            <Feather name="search" size={18} color={colors.textSecondary} />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={async () => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
              const doc = await createDocument('note');
              router.push(`/editor/${doc.id}`);
            }}
            style={[styles.iconBtn, { backgroundColor: colors.accentPurple }]}
          >
            <Feather name="plus" size={18} color="#fff" />
          </TouchableOpacity>
        </View>
      </View>

      {searchVisible && (
        <View style={[styles.searchBar, { backgroundColor: colors.bgSecondary, borderColor: colors.borderDefault, marginHorizontal: 20, marginBottom: 12 }]}>
          <Feather name="search" size={16} color={colors.textMuted} />
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Search documents..."
            placeholderTextColor={colors.textMuted}
            style={[styles.searchInput, { color: colors.textPrimary }]}
            autoFocus
          />
          {search.length > 0 && (
            <TouchableOpacity onPress={() => setSearch('')}>
              <Feather name="x" size={16} color={colors.textMuted} />
            </TouchableOpacity>
          )}
        </View>
      )}

      {/* Filter tabs */}
      <FlatList
        data={filters}
        horizontal
        keyExtractor={f => f.id}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filterRow}
        renderItem={({ item }) => (
          <TouchableOpacity
            onPress={() => { setFilter(item.id); Haptics.selectionAsync(); }}
            style={[
              styles.filterPill,
              {
                backgroundColor: filter === item.id ? colors.accentPurple : colors.bgSecondary,
                borderColor: filter === item.id ? colors.accentPurple : colors.borderDefault,
              },
            ]}
          >
            <Text style={[styles.filterText, { color: filter === item.id ? '#fff' : colors.textSecondary }]}>
              {item.label}
            </Text>
          </TouchableOpacity>
        )}
        style={{ maxHeight: 50 }}
      />

      <FlatList
        data={filtered}
        keyExtractor={d => d.id}
        renderItem={({ item }) => (
          <DocListItem
            doc={item}
            onPress={() => router.push(`/editor/${item.id}`)}
            onDelete={() => deleteDocument(item.id)}
          />
        )}
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: bottomPad + 80 }}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Feather name="file-text" size={48} color={colors.textMuted} />
            <Text style={[styles.emptyTitle, { color: colors.textSecondary }]}>
              {search ? 'No results found' : 'No documents yet'}
            </Text>
            <Text style={[styles.emptySubtitle, { color: colors.textMuted }]}>
              {search ? 'Try a different search term' : 'Tap + to create your first document'}
            </Text>
          </View>
        }
      />
    </View>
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
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 10,
    gap: 10,
  },
  searchInput: { flex: 1, fontSize: 15 },
  filterRow: { paddingHorizontal: 20, paddingBottom: 14, gap: 8, flexDirection: 'row' },
  filterPill: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 99,
    borderWidth: 1,
  },
  filterText: { fontSize: 13, fontWeight: '500' },
  docItem: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 10,
    overflow: 'hidden',
    gap: 12,
    paddingRight: 14,
    paddingVertical: 2,
  },
  typeBar: { width: 3, alignSelf: 'stretch' },
  iconWrap: { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  docInfo: { flex: 1, paddingVertical: 12 },
  docTitle: { fontSize: 15, fontWeight: '600', marginBottom: 4 },
  docPreview: { fontSize: 13, lineHeight: 18, marginBottom: 8 },
  docMeta: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  metaText: { fontSize: 11 },
  badge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 99, marginLeft: 'auto' },
  badgeText: { fontSize: 11, fontWeight: '700' },
  emptyState: { alignItems: 'center', paddingTop: 80, gap: 10 },
  emptyTitle: { fontSize: 18, fontWeight: '600', marginTop: 12 },
  emptySubtitle: { fontSize: 14, textAlign: 'center' },
});
