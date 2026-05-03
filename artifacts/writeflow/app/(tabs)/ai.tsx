import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import React, { useState } from 'react';
import {
  ActivityIndicator,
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
import { useColors } from '@/hooks/useColors';
import { useApp } from '@/context/AppContext';

const aiActions = [
  { id: 'clarity', icon: 'zap' as const, title: 'Improve Clarity', subtitle: 'Make it cleaner', color: '#4A9EFF' },
  { id: 'simplify', icon: 'minus-circle' as const, title: 'Simplify Language', subtitle: 'Easier to read', color: '#34D399' },
  { id: 'professional', icon: 'briefcase' as const, title: 'Professional Tone', subtitle: 'Formal & polished', color: '#FBBF24' },
  { id: 'casual', icon: 'smile' as const, title: 'Casual Tone', subtitle: 'Friendly & warm', color: '#F472B6' },
  { id: 'academic', icon: 'book-open' as const, title: 'Academic Style', subtitle: 'Scholarly voice', color: '#7C6AF7' },
  { id: 'shorten', icon: 'scissors' as const, title: 'Shorten It', subtitle: 'Be concise', color: '#F87171' },
];

interface AIResult {
  action: string;
  original: string;
  rewritten: string;
}

function ActionCard({ action, onPress, disabled }: {
  action: typeof aiActions[0];
  onPress: () => void;
  disabled?: boolean;
}) {
  const colors = useColors();
  return (
    <TouchableOpacity
      onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); onPress(); }}
      disabled={disabled}
      activeOpacity={0.75}
      style={[
        styles.actionCard,
        {
          backgroundColor: colors.bgSecondary,
          borderColor: colors.borderDefault,
          opacity: disabled ? 0.5 : 1,
        },
      ]}
    >
      <View style={[styles.actionAccent, { backgroundColor: action.color }]} />
      <View style={{ padding: 16 }}>
        <View style={[styles.actionIcon, { backgroundColor: `${action.color}20` }]}>
          <Feather name={action.icon} size={20} color={action.color} />
        </View>
        <Text style={[styles.actionTitle, { color: colors.textPrimary }]}>{action.title}</Text>
        <Text style={[styles.actionSubtitle, { color: colors.textSecondary }]}>{action.subtitle}</Text>
      </View>
    </TouchableOpacity>
  );
}

export default function AIScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { incrementAIRewrite } = useApp();
  const [inputText, setInputText] = useState('');
  const [prompt, setPrompt] = useState('');
  const [result, setResult] = useState<AIResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadingAction, setLoadingAction] = useState('');

  const topPad = Platform.OS === 'web' ? 67 : insets.top;
  const bottomPad = Platform.OS === 'web' ? 34 : insets.bottom;

  const systemPrompts: Record<string, string> = {
    clarity: 'Rewrite the following text to improve its clarity. Make it cleaner and easier to understand. Return only the rewritten text.',
    simplify: 'Simplify the following text. Use simpler words and shorter sentences. Return only the rewritten text.',
    professional: 'Rewrite the following text in a professional, formal tone. Return only the rewritten text.',
    casual: 'Rewrite the following text in a casual, friendly tone. Return only the rewritten text.',
    academic: 'Rewrite the following text in an academic style. Use scholarly vocabulary and formal structure. Return only the rewritten text.',
    shorten: 'Shorten the following text significantly while preserving the key meaning. Return only the shortened text.',
  };

  const simulateAI = (text: string, actionId: string): string => {
    const responses: Record<string, (t: string) => string> = {
      clarity: (t) => t.replace(/\bvery\s+/gi, '').replace(/\breally\s+/gi, '').replace(/\bin order to\b/gi, 'to'),
      simplify: (t) => t.replace(/\bfurthermore\b/gi, 'also').replace(/\butilize\b/gi, 'use').replace(/\bcommence\b/gi, 'start'),
      professional: (t) => t,
      casual: (t) => t,
      academic: (t) => t,
      shorten: (t) => t.split(' ').slice(0, Math.ceil(t.split(' ').length * 0.7)).join(' ') + '...',
    };
    return responses[actionId]?.(text) ?? text;
  };

  const handleAction = async (actionId: string, text: string) => {
    if (!text.trim()) return;
    setLoading(true);
    setLoadingAction(actionId);
    setResult(null);

    await new Promise(r => setTimeout(r, 1500));

    const rewritten = simulateAI(text, actionId);
    setResult({ action: actionId, original: text, rewritten });
    await incrementAIRewrite();
    setLoading(false);
    setLoadingAction('');
  };

  const handleCustomPrompt = async () => {
    if (!prompt.trim() || !inputText.trim()) return;
    setLoading(true);
    setLoadingAction('custom');
    setResult(null);

    await new Promise(r => setTimeout(r, 1800));
    setResult({ action: 'custom', original: inputText, rewritten: inputText });
    await incrementAIRewrite();
    setLoading(false);
    setLoadingAction('');
    setPrompt('');
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colors.bgPrimary }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={{ paddingTop: topPad + 8, paddingBottom: bottomPad + 80 }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={[styles.headerTitle, { color: colors.textPrimary }]}>AI Tools</Text>
          <View style={[styles.badge, { backgroundColor: colors.accentPurpleDim, borderColor: `${colors.accentPurple}40` }]}>
            <Feather name="cpu" size={12} color={colors.accentPurple} />
            <Text style={[styles.badgeText, { color: colors.accentPurple }]}>AI Assistant</Text>
          </View>
        </View>

        {/* Text input area */}
        <View style={[styles.inputCard, { backgroundColor: colors.bgSecondary, borderColor: colors.borderDefault }]}>
          <Text style={[styles.inputLabel, { color: colors.textMuted }]}>Paste your text here</Text>
          <TextInput
            value={inputText}
            onChangeText={setInputText}
            placeholder="Enter or paste text to rewrite..."
            placeholderTextColor={colors.textMuted}
            multiline
            style={[styles.textInput, { color: colors.textPrimary, fontFamily: 'Lora_400Regular' }]}
          />
          {inputText.length > 0 && (
            <View style={styles.inputMeta}>
              <Text style={[styles.inputMetaText, { color: colors.textMuted, fontFamily: 'JetBrainsMono_400Regular' }]}>
                {inputText.trim().split(/\s+/).filter(Boolean).length} words
              </Text>
              <TouchableOpacity onPress={() => setInputText('')}>
                <Feather name="x" size={14} color={colors.textMuted} />
              </TouchableOpacity>
            </View>
          )}
        </View>

        {/* AI action grid */}
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Rewrite Style</Text>
        </View>
        <View style={styles.actionGrid}>
          {aiActions.map(action => (
            <ActionCard
              key={action.id}
              action={action}
              onPress={() => handleAction(action.id, inputText)}
              disabled={loading || !inputText.trim()}
            />
          ))}
        </View>

        {/* Custom prompt */}
        <View style={[styles.customPromptCard, { backgroundColor: colors.bgSecondary, borderColor: colors.borderDefault }]}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 }}>
            <Feather name="message-circle" size={18} color={colors.accentPurple} />
            <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Ask AI anything</Text>
          </View>
          <View style={[styles.promptInput, { backgroundColor: colors.bgOverlay, borderColor: colors.borderDefault }]}>
            <TextInput
              value={prompt}
              onChangeText={setPrompt}
              placeholder="Make this more persuasive..."
              placeholderTextColor={colors.textMuted}
              style={[styles.promptTextInput, { color: colors.textPrimary }]}
              returnKeyType="send"
              onSubmitEditing={handleCustomPrompt}
            />
            <TouchableOpacity
              onPress={handleCustomPrompt}
              disabled={loading || !prompt.trim() || !inputText.trim()}
              style={[styles.sendBtn, { backgroundColor: colors.accentPurple, opacity: (loading || !prompt.trim() || !inputText.trim()) ? 0.5 : 1 }]}
            >
              <Feather name="send" size={16} color="#fff" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Loading */}
        {loading && (
          <View style={[styles.resultCard, { backgroundColor: colors.bgSecondary, borderColor: colors.borderDefault }]}>
            <View style={styles.loadingRow}>
              <ActivityIndicator size="small" color={colors.accentPurple} />
              <Text style={[styles.loadingText, { color: colors.textSecondary }]}>AI is rewriting...</Text>
            </View>
            <View style={[styles.loadingBar, { backgroundColor: colors.muted }]}>
              <View style={[styles.loadingProgress, { backgroundColor: colors.accentPurple }]} />
            </View>
          </View>
        )}

        {/* Result */}
        {result && !loading && (
          <View style={[styles.resultCard, { backgroundColor: colors.bgSecondary, borderColor: colors.borderDefault }]}>
            <View style={[styles.resultHeader, { borderBottomColor: colors.borderDefault }]}>
              <Feather name="check-circle" size={16} color={colors.accentGreen} />
              <Text style={[styles.resultTitle, { color: colors.textPrimary }]}>Rewrite Complete</Text>
            </View>
            <View style={styles.resultContent}>
              <Text style={[styles.resultLabel, { color: colors.textMuted }]}>Original</Text>
              <Text style={[styles.resultText, { color: colors.textSecondary, fontFamily: 'Lora_400Regular' }]}>
                {result.original}
              </Text>
              <View style={[styles.divider, { backgroundColor: colors.borderDefault }]} />
              <Text style={[styles.resultLabel, { color: colors.accentGreen }]}>Rewritten</Text>
              <Text style={[styles.resultText, { color: colors.textPrimary, fontFamily: 'Lora_400Regular' }]}>
                {result.rewritten}
              </Text>
            </View>
            <View style={styles.resultActions}>
              <TouchableOpacity
                onPress={() => { setInputText(result.rewritten); setResult(null); }}
                style={[styles.applyBtn, { backgroundColor: colors.accentGreen }]}
              >
                <Feather name="check" size={16} color="#fff" />
                <Text style={styles.applyBtnText}>Apply</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => setResult(null)}
                style={[styles.cancelBtn, { borderColor: colors.borderDefault }]}
              >
                <Text style={[styles.cancelBtnText, { color: colors.textSecondary }]}>Discard</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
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
    borderWidth: 1,
  },
  badgeText: { fontSize: 12, fontWeight: '600' },
  inputCard: {
    marginHorizontal: 20,
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    marginBottom: 24,
  },
  inputLabel: { fontSize: 11, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 8 },
  textInput: { fontSize: 15, minHeight: 100, lineHeight: 24 },
  inputMeta: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 8 },
  inputMetaText: { fontSize: 11 },
  sectionHeader: { paddingHorizontal: 20, marginBottom: 12 },
  sectionTitle: { fontSize: 17, fontWeight: '700' },
  actionGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 20,
    gap: 12,
    marginBottom: 24,
  },
  actionCard: {
    width: '47%',
    borderRadius: 16,
    borderWidth: 1,
    overflow: 'hidden',
  },
  actionAccent: { height: 3 },
  actionIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  actionTitle: { fontSize: 14, fontWeight: '600', marginBottom: 4 },
  actionSubtitle: { fontSize: 12 },
  customPromptCard: {
    marginHorizontal: 20,
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    marginBottom: 16,
  },
  promptInput: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    borderWidth: 1,
    paddingLeft: 14,
    paddingRight: 6,
    paddingVertical: 6,
    gap: 8,
  },
  promptTextInput: { flex: 1, fontSize: 15, paddingVertical: 8 },
  sendBtn: { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  resultCard: {
    marginHorizontal: 20,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 16,
    overflow: 'hidden',
  },
  resultHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 16,
    borderBottomWidth: 1,
  },
  resultTitle: { fontSize: 15, fontWeight: '600' },
  resultContent: { padding: 16, gap: 8 },
  resultLabel: { fontSize: 11, textTransform: 'uppercase', letterSpacing: 0.5, fontWeight: '600' },
  resultText: { fontSize: 15, lineHeight: 23 },
  divider: { height: 1, marginVertical: 8 },
  resultActions: { flexDirection: 'row', padding: 16, gap: 10 },
  applyBtn: {
    flex: 2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 12,
    gap: 6,
  },
  applyBtnText: { fontSize: 15, fontWeight: '600', color: '#fff' },
  cancelBtn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  cancelBtnText: { fontSize: 15 },
  loadingRow: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 16 },
  loadingText: { fontSize: 15 },
  loadingBar: { height: 3, marginHorizontal: 16, marginBottom: 16, borderRadius: 2, overflow: 'hidden' },
  loadingProgress: { width: '60%', height: 3, borderRadius: 2 },
});
