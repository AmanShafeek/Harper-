import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Alert,
  Animated,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { GrammarSheet } from '@/components/editor/GrammarSheet';
import { ExportSheet } from '@/components/editor/ExportSheet';
import { FloatingAI } from '@/components/editor/FloatingAI';
import { FormatToolbar } from '@/components/editor/FormatToolbar';
import { ScoreRing } from '@/components/ui/ScoreRing';
import { useApp } from '@/context/AppContext';
import { useColors } from '@/hooks/useColors';
import { checkGrammar, calculateWritingScore, type GrammarError } from '@/hooks/useGrammar';

export default function EditorScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { documents, updateDocument, incrementErrorFixed } = useApp();

  const doc = documents.find(d => d.id === id);
  const [content, setContent] = useState(doc?.content ?? '');
  const [title, setTitle] = useState(doc?.title ?? 'Untitled');
  const [errors, setErrors] = useState<GrammarError[]>([]);
  const [ignoredErrors, setIgnoredErrors] = useState<Set<string>>(new Set());
  const [grammarSheetOpen, setGrammarSheetOpen] = useState(false);
  const [aiSheetOpen, setAISheetOpen] = useState(false);
  const [scoreExpanded, setScoreExpanded] = useState(false);
  const [focusMode, setFocusMode] = useState(false);
  const [exportSheetOpen, setExportSheetOpen] = useState(false);
  const [saveStatus, setSaveStatus] = useState<'saving' | 'saved' | null>(null);
  const [keyboardVisible, setKeyboardVisible] = useState(false);

  const saveTimer = useRef<ReturnType<typeof setTimeout>>();
  const grammarTimer = useRef<ReturnType<typeof setTimeout>>();
  const scores = calculateWritingScore(content, errors);
  const activeErrors = errors.filter(e => !ignoredErrors.has(e.id));

  const topPad = Platform.OS === 'web' ? 67 : insets.top;
  const bottomPad = Platform.OS === 'web' ? 34 : insets.bottom;

  // Save on content change
  useEffect(() => {
    if (!id) return;
    clearTimeout(saveTimer.current);
    setSaveStatus('saving');
    saveTimer.current = setTimeout(async () => {
      await updateDocument(id, {
        content,
        title,
        score: scores.overall,
        wordCount: content.trim().split(/\s+/).filter(Boolean).length,
      });
      setSaveStatus('saved');
      setTimeout(() => setSaveStatus(null), 2000);
    }, 1500);
  }, [content, title]);

  // Grammar check with debounce
  useEffect(() => {
    clearTimeout(grammarTimer.current);
    grammarTimer.current = setTimeout(() => {
      const found = checkGrammar(content);
      setErrors(found);
    }, 400);
  }, [content]);

  const wordCount = content.trim().split(/\s+/).filter(Boolean).length;
  const readingTime = Math.ceil(wordCount / 200);

  const handleApplyFix = useCallback(async (error: GrammarError, suggestion: string) => {
    if (suggestion === 'Consider using active voice' || suggestion === 'Consider restructuring to start with the subject' || suggestion === 'Consider splitting into two shorter sentences') {
      setIgnoredErrors(prev => new Set([...prev, error.id]));
      return;
    }
    const newContent = content.substring(0, error.index) + suggestion + content.substring(error.index + error.length);
    setContent(newContent);
    setIgnoredErrors(prev => new Set([...prev, error.id]));
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    await incrementErrorFixed();
  }, [content, incrementErrorFixed]);

  const handleIgnore = useCallback((error: GrammarError) => {
    setIgnoredErrors(prev => new Set([...prev, error.id]));
  }, []);

  const handleLearnMore = useCallback((error: GrammarError) => {
    Alert.alert(
      'Grammar Rule',
      `${error.message}\n\n${error.explanation}`,
      [{ text: 'Got it', style: 'default' }]
    );
  }, []);

  const handleAIAction = (action: string) => {
    const actions: Record<string, string> = {
      clarity: 'Improving clarity...',
      simplify: 'Simplifying...',
      professional: 'Making professional...',
      grammar: 'Fixing grammar...',
    };
    // In a real app, this would call the AI API
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  };

  if (!doc) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.bgPrimary }}>
        <Text style={{ color: colors.textSecondary }}>Document not found</Text>
      </View>
    );
  }

  const headerOpacity = focusMode ? 0 : 1;

  return (
    <View style={{ flex: 1, backgroundColor: colors.bgPrimary }}>
      {/* Top bar */}
      <Animated.View
        style={[
          styles.topBar,
          {
            backgroundColor: colors.bgPrimary,
            borderBottomColor: colors.borderSubtle,
            paddingTop: topPad + 4,
            opacity: headerOpacity,
          },
        ]}
      >
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Feather name="arrow-left" size={22} color={colors.textPrimary} />
        </TouchableOpacity>

        <TextInput
          value={title}
          onChangeText={setTitle}
          style={[styles.titleInput, { color: colors.textPrimary }]}
          placeholder="Untitled"
          placeholderTextColor={colors.textMuted}
          selectTextOnFocus
        />

        <View style={styles.topRight}>
          {saveStatus && (
            <Text style={[styles.saveStatus, { color: colors.textMuted }]}>
              {saveStatus === 'saving' ? 'Saving...' : 'Saved'}
            </Text>
          )}
          <View style={[styles.privacyBadge, { backgroundColor: `${colors.accentGreen}15`, borderColor: `${colors.accentGreen}30` }]}>
            <Feather name="lock" size={10} color={colors.accentGreen} />
            <Text style={{ fontSize: 10, color: colors.accentGreen }}>Private</Text>
          </View>
          <TouchableOpacity
            onPress={() => {
              Alert.alert('Options', 'Document options', [
                { text: focusMode ? 'Exit Focus Mode' : 'Focus Mode', onPress: () => setFocusMode(f => !f) },
                { text: 'Export / Share', onPress: () => setExportSheetOpen(true) },
                { text: 'Cancel', style: 'cancel' },
              ]);
            }}
          >
            <Feather name="more-horizontal" size={22} color={colors.textSecondary} />
          </TouchableOpacity>
        </View>
      </Animated.View>

      {/* Score bar */}
      {!focusMode && (
        <TouchableOpacity
          onPress={() => setScoreExpanded(e => !e)}
          style={[styles.scoreBar, { backgroundColor: colors.bgSecondary, borderBottomColor: colors.borderSubtle }]}
        >
          <View style={{ flex: 1 }}>
            <View style={styles.scoreBarRow}>
              {[
                { label: 'Grammar', value: scores.grammar, color: colors.accentGreen },
                { label: 'Clarity', value: scores.clarity, color: colors.accentBlue },
                { label: 'Style', value: scores.style, color: colors.accentPurple },
                { label: 'Reading', value: scores.readability, color: colors.accentAmber },
              ].map(s => (
                <View key={s.label} style={styles.scoreSegment}>
                  <Text style={[styles.scoreSegmentLabel, { color: colors.textMuted }]}>{s.label}</Text>
                  <View style={[styles.scoreSegmentBar, { backgroundColor: colors.muted }]}>
                    <View style={[styles.scoreSegmentFill, { width: `${s.value}%`, backgroundColor: s.color }]} />
                  </View>
                </View>
              ))}
            </View>
          </View>
          <ScoreRing score={scores.overall} size={40} strokeWidth={4} showLabel={false} />
        </TouchableOpacity>
      )}

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={focusMode ? 0 : 120}
      >
        {/* Grammar error indicator */}
        {!focusMode && activeErrors.length > 0 && (
          <TouchableOpacity
            onPress={() => setGrammarSheetOpen(true)}
            style={[styles.errorBanner, { backgroundColor: `${colors.accentRed}15`, borderColor: `${colors.accentRed}30` }]}
          >
            <Feather name="alert-circle" size={14} color={colors.accentRed} />
            <Text style={[styles.errorBannerText, { color: colors.accentRed }]}>
              {activeErrors.length} grammar {activeErrors.length === 1 ? 'issue' : 'issues'} found
            </Text>
            <Text style={[styles.reviewText, { color: colors.accentRed }]}>Review</Text>
            <Feather name="chevron-right" size={14} color={colors.accentRed} />
          </TouchableOpacity>
        )}

        {/* Editor */}
        <ScrollView
          style={{ flex: 1 }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <TextInput
            value={content}
            onChangeText={setContent}
            multiline
            placeholder="Begin writing..."
            placeholderTextColor={colors.textMuted}
            style={[
              styles.editor,
              {
                color: colors.textPrimary,
                fontFamily: 'Lora_400Regular',
                fontSize: focusMode ? 19 : 17,
              },
            ]}
            textAlignVertical="top"
            autoCapitalize="sentences"
            autoCorrect={false}
            spellCheck={false}
          />
          <View style={{ height: 120 }} />
        </ScrollView>

        {/* Bottom status bar */}
        {!focusMode && (
          <View style={[styles.statusBar, { backgroundColor: colors.bgSecondary, borderTopColor: colors.borderSubtle }]}>
            <Text style={[styles.statusText, { color: colors.textMuted, fontFamily: 'JetBrainsMono_400Regular' }]}>
              {wordCount} words
            </Text>
            <Text style={[styles.statusText, { color: colors.textMuted }]}>
              ~{readingTime} min read
            </Text>
            {activeErrors.length === 0 && wordCount > 0 && (
              <View style={[styles.clearBadge, { backgroundColor: `${colors.accentGreen}20` }]}>
                <Feather name="check" size={10} color={colors.accentGreen} />
                <Text style={{ fontSize: 10, color: colors.accentGreen }}>No errors</Text>
              </View>
            )}
          </View>
        )}

        {/* Format toolbar */}
        {!focusMode && (
          <FormatToolbar onAction={() => {}} />
        )}
      </KeyboardAvoidingView>

      {/* Floating AI button */}
      <FloatingAI
        onPress={() => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          router.push('/(tabs)/ai');
        }}
        onAction={handleAIAction}
      />

      {/* Grammar sheet */}
      <GrammarSheet
        errors={activeErrors}
        onApply={handleApplyFix}
        onIgnore={handleIgnore}
        onLearnMore={handleLearnMore}
        visible={grammarSheetOpen}
        onClose={() => setGrammarSheetOpen(false)}
      />

      {/* Export sheet */}
      <ExportSheet
        visible={exportSheetOpen}
        onClose={() => setExportSheetOpen(false)}
        title={title}
        content={content}
        wordCount={wordCount}
        score={scores.overall}
      />

      {/* Focus mode vignette */}
      {focusMode && (
        <>
          <TouchableOpacity
            style={StyleSheet.absoluteFill}
            onPress={() => setFocusMode(false)}
            activeOpacity={1}
          />
          <View style={[styles.topVignette, { backgroundColor: colors.bgPrimary }]} pointerEvents="none" />
          <View style={[styles.bottomVignette, { backgroundColor: colors.bgPrimary }]} pointerEvents="none" />
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingBottom: 12,
    borderBottomWidth: 1,
    gap: 8,
  },
  backBtn: { padding: 4 },
  titleInput: {
    flex: 1,
    fontSize: 17,
    fontWeight: '600',
    padding: 0,
  },
  topRight: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  saveStatus: { fontSize: 12 },
  privacyBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 99,
    borderWidth: 1,
  },
  scoreBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: 1,
    gap: 12,
  },
  scoreBarRow: { flexDirection: 'row', gap: 12 },
  scoreSegment: { flex: 1, gap: 4 },
  scoreSegmentLabel: { fontSize: 9, textTransform: 'uppercase', letterSpacing: 0.3 },
  scoreSegmentBar: { height: 3, borderRadius: 2, overflow: 'hidden' },
  scoreSegmentFill: { height: 3, borderRadius: 2 },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderWidth: 1,
    marginHorizontal: 16,
    marginVertical: 8,
    borderRadius: 12,
  },
  errorBannerText: { flex: 1, fontSize: 13 },
  reviewText: { fontSize: 13, fontWeight: '600' },
  editor: {
    padding: 20,
    lineHeight: 30,
    letterSpacing: 0.2,
    minHeight: 400,
  },
  statusBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderTopWidth: 1,
  },
  statusText: { fontSize: 11 },
  clearBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 99,
    marginLeft: 'auto',
  },
  topVignette: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 60,
    opacity: 0.8,
  },
  bottomVignette: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 60,
    opacity: 0.8,
  },
});
