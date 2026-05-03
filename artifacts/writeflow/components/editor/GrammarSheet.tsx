import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import React, { useCallback, useRef } from 'react';
import {
  Animated,
  FlatList,
  Platform,
  PanResponder,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useColors } from '@/hooks/useColors';
import type { GrammarError } from '@/hooks/useGrammar';

interface GrammarSheetProps {
  errors: GrammarError[];
  onApply: (error: GrammarError, suggestion: string) => void;
  onIgnore: (error: GrammarError) => void;
  onLearnMore: (error: GrammarError) => void;
  visible: boolean;
  onClose: () => void;
}

const errorTypeLabel: Record<string, string> = {
  grammar: 'Grammar Error',
  style: 'Style Suggestion',
  warning: 'Warning',
  clarity: 'Clarity Issue',
};

const errorTypeColor: Record<string, string> = {};

function ErrorCard({
  error,
  onApply,
  onIgnore,
  onLearnMore,
}: {
  error: GrammarError;
  onApply: (suggestion: string) => void;
  onIgnore: () => void;
  onLearnMore: () => void;
}) {
  const colors = useColors();

  const typeColors: Record<string, string> = {
    grammar: colors.accentRed,
    style: colors.accentPurple,
    warning: colors.accentAmber,
    clarity: colors.accentBlue,
  };
  const typeColor = typeColors[error.type] || colors.accentPurple;

  return (
    <View
      style={{
        backgroundColor: colors.bgElevated,
        borderRadius: 16,
        marginBottom: 12,
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: colors.borderDefault,
      }}
    >
      <View style={{ height: 3, backgroundColor: typeColor }} />
      <View style={{ padding: 16 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 }}>
          <View style={{ backgroundColor: `${typeColor}20`, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 99 }}>
            <Text style={{ fontSize: 11, color: typeColor, fontWeight: '600' }}>
              {errorTypeLabel[error.type]}
            </Text>
          </View>
        </View>

        <Text style={{ fontSize: 15, color: colors.textPrimary, fontFamily: 'Lora_400Regular', marginBottom: 6 }}>
          "{error.word}"
        </Text>
        <Text style={{ fontSize: 13, color: colors.textSecondary, lineHeight: 19, marginBottom: 12 }}>
          {error.explanation}
        </Text>

        {error.suggestions.length > 0 && error.suggestions[0] !== 'Consider using active voice' && error.suggestions[0] !== 'Consider restructuring to start with the subject' && (
          <View style={{ marginBottom: 12 }}>
            <Text style={{ fontSize: 11, color: colors.textMuted, marginBottom: 8, textTransform: 'uppercase', letterSpacing: 0.5 }}>
              Suggestions
            </Text>
            <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
              {error.suggestions.map((s, i) => (
                <TouchableOpacity
                  key={i}
                  onPress={() => onApply(s)}
                  activeOpacity={0.7}
                  style={{
                    backgroundColor: `${colors.accentGreen}20`,
                    paddingHorizontal: 14,
                    paddingVertical: 8,
                    borderRadius: 99,
                    borderWidth: 1,
                    borderColor: `${colors.accentGreen}40`,
                  }}
                >
                  <Text style={{ fontSize: 13, color: colors.accentGreen, fontWeight: '500' }}>{s}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}

        <View style={{ flexDirection: 'row', gap: 10 }}>
          <TouchableOpacity
            onPress={onIgnore}
            style={{
              flex: 1,
              paddingVertical: 10,
              borderRadius: 10,
              borderWidth: 1,
              borderColor: colors.borderDefault,
              alignItems: 'center',
            }}
          >
            <Text style={{ fontSize: 13, color: colors.textSecondary }}>Ignore</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={onLearnMore}
            style={{
              flex: 1,
              paddingVertical: 10,
              borderRadius: 10,
              borderWidth: 1,
              borderColor: colors.borderDefault,
              alignItems: 'center',
            }}
          >
            <Text style={{ fontSize: 13, color: colors.textAccent }}>Learn more</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

export function GrammarSheet({ errors, onApply, onIgnore, onLearnMore, visible, onClose }: GrammarSheetProps) {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const translateY = useRef(new Animated.Value(400)).current;

  React.useEffect(() => {
    Animated.spring(translateY, {
      toValue: visible ? 0 : 400,
      useNativeDriver: true,
      damping: 20,
      stiffness: 200,
    }).start();
  }, [visible]);

  if (!visible && errors.length === 0) return null;

  return (
    <Animated.View
      style={[
        styles.sheet,
        {
          backgroundColor: colors.bgSecondary,
          borderTopColor: colors.borderDefault,
          transform: [{ translateY }],
          paddingBottom: insets.bottom + 8,
        },
      ]}
    >
      <View style={[styles.handle, { backgroundColor: colors.borderStrong }]} />
      <View style={styles.header}>
        <View>
          <Text style={{ fontSize: 17, fontWeight: '600', color: colors.textPrimary }}>
            Grammar Review
          </Text>
          <Text style={{ fontSize: 13, color: colors.textSecondary, marginTop: 2 }}>
            {errors.length} {errors.length === 1 ? 'issue' : 'issues'} found
          </Text>
        </View>
        <TouchableOpacity onPress={onClose} style={{ padding: 8 }}>
          <Feather name="x" size={20} color={colors.textSecondary} />
        </TouchableOpacity>
      </View>

      {errors.length === 0 ? (
        <View style={{ alignItems: 'center', paddingVertical: 32 }}>
          <Feather name="check-circle" size={40} color={colors.accentGreen} />
          <Text style={{ fontSize: 16, color: colors.textPrimary, fontWeight: '600', marginTop: 12 }}>
            No issues found
          </Text>
          <Text style={{ fontSize: 13, color: colors.textSecondary, marginTop: 4 }}>
            Your writing looks great!
          </Text>
        </View>
      ) : (
        <FlatList
          data={errors}
          keyExtractor={e => e.id}
          renderItem={({ item }) => (
            <ErrorCard
              error={item}
              onApply={s => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                onApply(item, s);
              }}
              onIgnore={() => onIgnore(item)}
              onLearnMore={() => onLearnMore(item)}
            />
          )}
          contentContainerStyle={{ padding: 16 }}
          showsVerticalScrollIndicator={false}
          style={{ maxHeight: 400 }}
        />
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  sheet: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    borderTopWidth: 1,
    shadowColor: '#000',
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 10,
  },
  handle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    alignSelf: 'center',
    marginTop: 12,
    marginBottom: 4,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
});
