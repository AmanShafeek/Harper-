import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import React, { useRef, useState } from 'react';
import {
  Animated,
  Dimensions,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '@/context/AppContext';
import { useColors } from '@/hooks/useColors';

const { width } = Dimensions.get('window');

const writingTypes = [
  { id: 'email', label: 'Emails', icon: 'mail' as const },
  { id: 'note', label: 'Notes & Journals', icon: 'book-open' as const },
  { id: 'essay', label: 'Essays & Reports', icon: 'file-text' as const },
  { id: 'professional', label: 'Professional Docs', icon: 'briefcase' as const },
  { id: 'social', label: 'Social Media', icon: 'hash' as const },
  { id: 'creative', label: 'Creative Writing', icon: 'edit-3' as const },
];

const levels = ['Beginner', 'Intermediate', 'Advanced'];

export default function OnboardingScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { completeOnboarding, updateWritingPrefs } = useApp();
  const [step, setStep] = useState(0);
  const [selectedTypes, setSelectedTypes] = useState<string[]>([]);
  const [selectedLevel, setSelectedLevel] = useState('Intermediate');
  const fadeAnim = useRef(new Animated.Value(1)).current;
  const slideAnim = useRef(new Animated.Value(0)).current;

  const topPad = Platform.OS === 'web' ? 67 : insets.top;
  const bottomPad = Platform.OS === 'web' ? 34 : insets.bottom;

  const animateToStep = (next: number) => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 0, duration: 150, useNativeDriver: true }),
      Animated.timing(slideAnim, { toValue: -20, duration: 150, useNativeDriver: true }),
    ]).start(() => {
      setStep(next);
      slideAnim.setValue(20);
      Animated.parallel([
        Animated.timing(fadeAnim, { toValue: 1, duration: 250, useNativeDriver: true }),
        Animated.timing(slideAnim, { toValue: 0, duration: 250, useNativeDriver: true }),
      ]).start();
    });
  };

  const handleNext = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (step < 2) {
      animateToStep(step + 1);
    } else {
      handleFinish();
    }
  };

  const handleFinish = async () => {
    await updateWritingPrefs(selectedTypes, selectedLevel.toLowerCase());
    await completeOnboarding();
    router.replace('/(tabs)');
  };

  const toggleType = (id: string) => {
    Haptics.selectionAsync();
    setSelectedTypes(prev =>
      prev.includes(id) ? prev.filter(t => t !== id) : [...prev, id]
    );
  };

  const renderStep = () => {
    switch (step) {
      case 0:
        return (
          <View style={styles.stepContent}>
            <View style={[styles.logoContainer, { backgroundColor: colors.accentPurpleDim, borderColor: colors.borderFocus }]}>
              <Text style={[styles.logoText, { color: colors.accentPurple }]}>W</Text>
            </View>
            <Text style={[styles.appName, { color: colors.textPrimary }]}>WriteFlow</Text>
            <Text style={[styles.tagline, { color: colors.textSecondary }]}>
              Write with confidence.
            </Text>

            <View style={[styles.featureCard, { backgroundColor: colors.bgSecondary, borderColor: colors.borderDefault }]}>
              <Text style={[styles.featureCardTitle, { color: colors.textSecondary }]}>
                The writing assistant that respects your privacy
              </Text>
              <View style={styles.featurePills}>
                {[
                  { icon: 'lock' as const, label: 'Offline-first' },
                  { icon: 'zap' as const, label: 'Instant corrections' },
                  { icon: 'cpu' as const, label: 'AI-powered rewrites' },
                ].map(f => (
                  <View key={f.label} style={[styles.featurePill, { backgroundColor: colors.accentPurpleDim, borderColor: `${colors.accentPurple}30` }]}>
                    <Feather name={f.icon} size={12} color={colors.accentPurple} />
                    <Text style={[styles.featurePillText, { color: colors.textAccent }]}>{f.label}</Text>
                  </View>
                ))}
              </View>
            </View>
          </View>
        );
      case 1:
        return (
          <View style={styles.stepContent}>
            <View style={[styles.mockEditor, { backgroundColor: colors.bgSecondary, borderColor: colors.borderDefault }]}>
              <View style={styles.mockEditorHeader}>
                <View style={[styles.mockDot, { backgroundColor: colors.accentRed }]} />
                <View style={[styles.mockDot, { backgroundColor: colors.accentAmber }]} />
                <View style={[styles.mockDot, { backgroundColor: colors.accentGreen }]} />
              </View>
              <View style={styles.mockEditorContent}>
                <Text style={[styles.mockEditorText, { color: colors.textPrimary, fontFamily: 'Lora_400Regular' }]}>
                  The team was very very impressed with{' '}
                  <Text style={{ borderBottomWidth: 2, borderBottomColor: colors.accentRed }}>
                    recieve
                  </Text>
                  {' '}the results...
                </Text>
                <View style={[styles.mockSuggestion, { backgroundColor: colors.bgElevated, borderColor: colors.borderDefault }]}>
                  <Feather name="check-circle" size={12} color={colors.accentGreen} />
                  <Text style={{ fontSize: 12, color: colors.accentGreen, marginLeft: 6 }}>receive</Text>
                </View>
              </View>
            </View>

            <Text style={[styles.stepTitle, { color: colors.textPrimary }]}>
              Grammar that never slows you down
            </Text>
            <Text style={[styles.stepSubtitle, { color: colors.textSecondary }]}>
              Harper runs entirely on your device. No internet needed — instant, private, and always available.
            </Text>

            <View style={[styles.privacyBadge, { backgroundColor: `${colors.accentGreen}15`, borderColor: `${colors.accentGreen}30` }]}>
              <Feather name="lock" size={12} color={colors.accentGreen} />
              <Text style={{ fontSize: 12, color: colors.accentGreen, marginLeft: 6 }}>Your data never leaves your device</Text>
            </View>
          </View>
        );
      case 2:
        return (
          <View style={styles.stepContent}>
            <Text style={[styles.stepTitle, { color: colors.textPrimary }]}>What do you write?</Text>
            <Text style={[styles.stepSubtitle, { color: colors.textSecondary }]}>Choose all that apply</Text>
            <View style={styles.typeGrid}>
              {writingTypes.map(t => {
                const isSelected = selectedTypes.includes(t.id);
                return (
                  <TouchableOpacity
                    key={t.id}
                    onPress={() => toggleType(t.id)}
                    activeOpacity={0.7}
                    style={[
                      styles.typeCard,
                      {
                        backgroundColor: isSelected ? colors.accentPurpleDim : colors.bgSecondary,
                        borderColor: isSelected ? colors.accentPurple : colors.borderDefault,
                      },
                    ]}
                  >
                    <Feather name={t.icon} size={22} color={isSelected ? colors.accentPurple : colors.textSecondary} />
                    <Text style={[styles.typeLabel, { color: isSelected ? colors.accentPurple : colors.textSecondary }]}>
                      {t.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>Your English level</Text>
            <View style={[styles.segmentControl, { backgroundColor: colors.bgSecondary, borderColor: colors.borderDefault }]}>
              {levels.map(l => (
                <TouchableOpacity
                  key={l}
                  onPress={() => { setSelectedLevel(l); Haptics.selectionAsync(); }}
                  style={[
                    styles.segment,
                    selectedLevel === l && { backgroundColor: colors.accentPurple },
                  ]}
                >
                  <Text style={[
                    styles.segmentText,
                    { color: selectedLevel === l ? '#fff' : colors.textSecondary }
                  ]}>{l}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        );
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.bgPrimary }]}>
      {/* Background blobs */}
      <View style={[styles.blob1, { backgroundColor: `${colors.accentPurple}12` }]} />
      <View style={[styles.blob2, { backgroundColor: `${colors.accentBlue}08` }]} />

      <ScrollView
        contentContainerStyle={{ paddingTop: topPad + 20, paddingBottom: bottomPad + 20, flexGrow: 1 }}
        showsVerticalScrollIndicator={false}
      >
        <Animated.View style={[styles.content, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
          {renderStep()}
        </Animated.View>
      </ScrollView>

      {/* Bottom actions */}
      <View style={[styles.bottomBar, { paddingBottom: bottomPad + 16, backgroundColor: colors.bgPrimary }]}>
        {/* Progress dots */}
        <View style={styles.dots}>
          {[0, 1, 2].map(i => (
            <View
              key={i}
              style={[
                styles.dot,
                { backgroundColor: i === step ? colors.accentPurple : colors.borderDefault },
                i === step && { width: 20 },
              ]}
            />
          ))}
        </View>

        <TouchableOpacity
          onPress={handleNext}
          activeOpacity={0.85}
          style={[styles.continueButton, { backgroundColor: colors.accentPurple }]}
        >
          <Text style={styles.continueText}>
            {step < 2 ? 'Continue' : 'Start Writing'}
          </Text>
          <Feather name="arrow-right" size={18} color="#fff" />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  blob1: {
    position: 'absolute',
    width: 300,
    height: 300,
    borderRadius: 150,
    top: -80,
    right: -80,
  },
  blob2: {
    position: 'absolute',
    width: 200,
    height: 200,
    borderRadius: 100,
    bottom: 200,
    left: -60,
  },
  content: { flex: 1 },
  stepContent: { paddingHorizontal: 24, alignItems: 'center', flex: 1 },
  logoContainer: {
    width: 100,
    height: 100,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    marginBottom: 20,
    marginTop: 20,
  },
  logoText: { fontSize: 56, fontWeight: '700', fontFamily: 'Playfair_700Bold' },
  appName: { fontSize: 36, fontWeight: '700', fontFamily: 'Playfair_700Bold', marginBottom: 8 },
  tagline: { fontSize: 17, fontFamily: 'Lora_400Regular', marginBottom: 40, fontStyle: 'italic' },
  featureCard: {
    width: '100%',
    padding: 20,
    borderRadius: 20,
    borderWidth: 1,
  },
  featureCardTitle: { fontSize: 14, textAlign: 'center', marginBottom: 16, lineHeight: 20 },
  featurePills: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'center' },
  featurePill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 99,
    borderWidth: 1,
    gap: 6,
  },
  featurePillText: { fontSize: 12, fontWeight: '500' },
  mockEditor: {
    width: '100%',
    borderRadius: 16,
    borderWidth: 1,
    overflow: 'hidden',
    marginBottom: 28,
    marginTop: 16,
  },
  mockEditorHeader: { flexDirection: 'row', gap: 8, padding: 12 },
  mockDot: { width: 10, height: 10, borderRadius: 5 },
  mockEditorContent: { padding: 16, paddingTop: 8 },
  mockEditorText: { fontSize: 15, lineHeight: 24 },
  mockSuggestion: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    marginTop: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 99,
    borderWidth: 1,
  },
  stepTitle: { fontSize: 26, fontWeight: '700', textAlign: 'center', marginBottom: 8 },
  stepSubtitle: { fontSize: 15, textAlign: 'center', lineHeight: 22, marginBottom: 24 },
  privacyBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 99,
    borderWidth: 1,
  },
  typeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    justifyContent: 'center',
    marginBottom: 28,
    width: '100%',
  },
  typeCard: {
    width: (width - 72) / 2,
    padding: 16,
    borderRadius: 16,
    borderWidth: 1.5,
    alignItems: 'center',
    gap: 10,
  },
  typeLabel: { fontSize: 13, fontWeight: '500', textAlign: 'center' },
  sectionLabel: { fontSize: 14, marginBottom: 10, alignSelf: 'flex-start', fontWeight: '500' },
  segmentControl: {
    flexDirection: 'row',
    borderRadius: 12,
    borderWidth: 1,
    overflow: 'hidden',
    width: '100%',
  },
  segment: { flex: 1, paddingVertical: 12, alignItems: 'center', borderRadius: 10 },
  segmentText: { fontSize: 14, fontWeight: '500' },
  bottomBar: { paddingHorizontal: 24, paddingTop: 16, gap: 16 },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 6 },
  dot: { height: 6, width: 6, borderRadius: 3 },
  continueButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 99,
    gap: 8,
  },
  continueText: { fontSize: 16, fontWeight: '600', color: '#fff' },
});
