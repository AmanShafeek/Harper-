import { Feather } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';
import * as Haptics from 'expo-haptics';
import React, { useState } from 'react';
import {
  Animated,
  Modal,
  Platform,
  Share,
  StyleSheet,
  Text,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useColors } from '@/hooks/useColors';

interface ExportSheetProps {
  visible: boolean;
  onClose: () => void;
  title: string;
  content: string;
  wordCount: number;
  score: number;
}

function toMarkdown(title: string, content: string): string {
  const date = new Date().toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
  return `# ${title}\n\n*${date}*\n\n---\n\n${content}`;
}

export function ExportSheet({ visible, onClose, title, content, wordCount, score }: ExportSheetProps) {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const bottomPad = Platform.OS === 'web' ? 34 : insets.bottom;
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const markCopied = (id: string) => {
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleCopyPlain = async () => {
    await Clipboard.setStringAsync(content);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    markCopied('plain');
  };

  const handleCopyMarkdown = async () => {
    const md = toMarkdown(title, content);
    await Clipboard.setStringAsync(md);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    markCopied('markdown');
  };

  const handleShare = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    try {
      await Share.share(
        {
          title,
          message: Platform.OS === 'ios' ? content : `${title}\n\n${content}`,
          url: undefined,
        },
        { dialogTitle: `Share "${title}"` }
      );
    } catch {
      // dismissed
    }
  };

  const handleShareMarkdown = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    const md = toMarkdown(title, content);
    try {
      await Share.share(
        {
          title: `${title}.md`,
          message: md,
        },
        { dialogTitle: `Export "${title}" as Markdown` }
      );
    } catch {
      // dismissed
    }
  };

  const actions = [
    {
      id: 'plain',
      icon: 'clipboard' as const,
      label: 'Copy as Plain Text',
      description: 'Paste anywhere — emails, notes, docs',
      color: colors.accentBlue,
      onPress: handleCopyPlain,
    },
    {
      id: 'markdown',
      icon: 'hash' as const,
      label: 'Copy as Markdown',
      description: 'Formatted for GitHub, Notion, Obsidian',
      color: colors.accentPurple,
      onPress: handleCopyMarkdown,
    },
    {
      id: 'share',
      icon: 'share-2' as const,
      label: 'Share Document',
      description: 'Open the native share sheet',
      color: colors.accentGreen,
      onPress: handleShare,
    },
    {
      id: 'share-md',
      icon: 'file-text' as const,
      label: 'Export as Markdown File',
      description: 'Share a .md file with metadata',
      color: colors.accentAmber,
      onPress: handleShareMarkdown,
    },
  ];

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <TouchableWithoutFeedback onPress={onClose}>
        <View style={styles.overlay} />
      </TouchableWithoutFeedback>

      <View style={[styles.sheet, { backgroundColor: colors.bgSecondary, paddingBottom: bottomPad + 16 }]}>
        {/* Handle */}
        <View style={[styles.handle, { backgroundColor: colors.muted }]} />

        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={[styles.sheetTitle, { color: colors.textPrimary, fontFamily: 'Lora_400Regular' }]}>
              Export Document
            </Text>
            <Text style={[styles.meta, { color: colors.textMuted }]}>
              {wordCount} words · Score {score}/100
            </Text>
          </View>
          <TouchableOpacity onPress={onClose} style={[styles.closeBtn, { backgroundColor: colors.muted }]}>
            <Feather name="x" size={16} color={colors.textSecondary} />
          </TouchableOpacity>
        </View>

        {/* Document preview */}
        <View style={[styles.preview, { backgroundColor: colors.bgPrimary, borderColor: colors.borderSubtle }]}>
          <Feather name="file-text" size={14} color={colors.textMuted} />
          <Text style={[styles.previewTitle, { color: colors.textPrimary }]} numberOfLines={1}>
            {title || 'Untitled'}
          </Text>
          <Text style={[styles.previewContent, { color: colors.textMuted }]} numberOfLines={1}>
            {content.trim().substring(0, 60) || 'No content'}…
          </Text>
        </View>

        {/* Actions */}
        <View style={styles.actions}>
          {actions.map((action) => {
            const copied = copiedId === action.id;
            return (
              <TouchableOpacity
                key={action.id}
                onPress={action.onPress}
                style={[
                  styles.actionRow,
                  {
                    backgroundColor: copied ? `${action.color}15` : colors.bgPrimary,
                    borderColor: copied ? `${action.color}40` : colors.borderSubtle,
                  },
                ]}
                activeOpacity={0.7}
              >
                <View style={[styles.actionIcon, { backgroundColor: `${action.color}18` }]}>
                  <Feather
                    name={copied ? 'check' : action.icon}
                    size={18}
                    color={action.color}
                  />
                </View>
                <View style={styles.actionText}>
                  <Text style={[styles.actionLabel, { color: colors.textPrimary }]}>
                    {copied ? 'Copied!' : action.label}
                  </Text>
                  <Text style={[styles.actionDesc, { color: colors.textMuted }]}>
                    {action.description}
                  </Text>
                </View>
                {!copied && (
                  <Feather name="chevron-right" size={16} color={colors.textMuted} />
                )}
              </TouchableOpacity>
            );
          })}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  sheet: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingTop: 12,
    paddingHorizontal: 20,
    gap: 16,
  },
  handle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: 4,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  sheetTitle: {
    fontSize: 20,
    fontWeight: '600',
  },
  meta: {
    fontSize: 13,
    marginTop: 2,
  },
  closeBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  preview: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  previewTitle: {
    fontSize: 14,
    fontWeight: '600',
    flex: 0,
    maxWidth: 120,
  },
  previewContent: {
    fontSize: 13,
    flex: 1,
  },
  actions: {
    gap: 10,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
  },
  actionIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionText: {
    flex: 1,
    gap: 2,
  },
  actionLabel: {
    fontSize: 15,
    fontWeight: '600',
  },
  actionDesc: {
    fontSize: 12,
  },
});
