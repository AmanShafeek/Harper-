import { Feather } from '@expo/vector-icons';
import React from 'react';
import {
  Platform,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import { useColors } from '@/hooks/useColors';

type FormatAction = 'bold' | 'italic' | 'underline' | 'h1' | 'h2' | 'bullet' | 'numbered' | 'quote' | 'link';

interface FormatToolbarProps {
  onAction: (action: FormatAction) => void;
  activeFormats?: FormatAction[];
}

const tools: Array<{ action: FormatAction; icon: React.ComponentProps<typeof Feather>['name']; label: string }> = [
  { action: 'bold', icon: 'bold', label: 'Bold' },
  { action: 'italic', icon: 'italic', label: 'Italic' },
  { action: 'underline', icon: 'underline', label: 'Underline' },
  { action: 'h1', icon: 'type', label: 'H1' },
  { action: 'h2', icon: 'type', label: 'H2' },
  { action: 'bullet', icon: 'list', label: 'Bullet' },
  { action: 'numbered', icon: 'list', label: 'Numbered' },
  { action: 'quote', icon: 'message-square', label: 'Quote' },
  { action: 'link', icon: 'link', label: 'Link' },
];

export function FormatToolbar({ onAction, activeFormats = [] }: FormatToolbarProps) {
  const colors = useColors();

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: colors.bgElevated,
          borderTopColor: colors.borderDefault,
        },
      ]}
    >
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {tools.map((tool) => {
          const isActive = activeFormats.includes(tool.action);
          return (
            <TouchableOpacity
              key={tool.action}
              onPress={() => onAction(tool.action)}
              activeOpacity={0.7}
              style={[
                styles.tool,
                isActive && { backgroundColor: colors.accentPurpleDim },
              ]}
            >
              <Feather
                name={tool.icon}
                size={18}
                color={isActive ? colors.accentPurple : colors.textSecondary}
              />
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderTopWidth: 1,
    paddingVertical: 4,
  },
  scrollContent: {
    paddingHorizontal: 8,
    gap: 2,
    flexDirection: 'row',
    alignItems: 'center',
  },
  tool: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
